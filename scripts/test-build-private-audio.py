import importlib.util
import pathlib
import tempfile
import unittest
import json
import hashlib
import subprocess
import zipfile
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("audio_stage", pathlib.Path(__file__).with_name("build-private-audio.py"))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

class StageTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.temp.name)
        self.bank = self.root / "private"
        self.game = self.root / "game"
        self.target = self.game / "src/assets/bornholmslek/ljud/bee.mp3"
        self.target.parent.mkdir(parents=True)
        self.target.write_bytes(b"old")
        self.originals = {"bee": mod.git_blob(b"old")}
        self.archive = self.bank / "approved.zip"
        self.bank.mkdir()
        with zipfile.ZipFile(self.archive, "w") as z:
            z.writestr("LJUD/bee.mp3", b"new")
        data = self.archive.read_bytes()
        self.entry = dict(id="bee", kind="effects", scope="shared",
                          target="src/assets/bornholmslek/ljud/bee.mp3", bankFile="LJUD/bee.mp3",
                          sha256=mod.digest(b"new"), deliveryAllowed=True, state="ready",
                          qa={"passed": True}, deliveryMode="private-build-only")
        self.manifest = dict(version=1, archives=[dict(path="approved.zip", sha256=mod.digest(data),
              blob=hashlib.sha1(f"blob {len(data)}\0".encode()+data).hexdigest(), members=[self.entry])])
        self.save()
    def tearDown(self):
        self.temp.cleanup()
    def save(self):
        path = self.bank / mod.MANIFEST
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(self.manifest))
    def test_exact_mapping_and_restore(self):
        result = mod.verified_effects(self.bank, self.game, self.originals)
        self.assertEqual(result, {self.target: b"new"})
        with self.assertRaises(RuntimeError):
            with mod.stage(result):
                self.assertEqual(self.target.read_bytes(), b"new")
                raise RuntimeError()
        self.assertEqual(self.target.read_bytes(), b"old")
    def test_unapproved_or_speech_not_staged(self):
        self.entry["deliveryAllowed"] = False
        self.save()
        self.assertEqual(mod.verified_effects(self.bank, self.game, self.originals), {})
        self.entry.update(deliveryAllowed=True, kind="speech", id="sv-rhyme-015")
        self.save()
        self.assertEqual(mod.verified_effects(self.bank, self.game, self.originals), {})
    def test_mapping_and_hash_rejections(self):
        for key, wrong in [("id", "piano"), ("target", "../elsewhere"), ("sha256", "0"*64)]:
            old = self.entry[key]
            self.entry[key] = wrong
            self.save()
            with self.assertRaises(ValueError):
                mod.verified_effects(self.bank, self.game, self.originals)
            self.entry[key] = old
        self.save()
    def test_dist_verification(self):
        (self.game / "dist").mkdir()
        replacements = mod.verified_effects(self.bank, self.game, self.originals)
        with self.assertRaises(ValueError):
            mod.verify_dist(self.game, replacements)
        (self.game / "dist/bee-abc.mp3").write_bytes(b"new")
        mod.verify_dist(self.game, replacements)

    def test_changed_original_blocks_private_replacement(self):
        self.target.write_bytes(b"unreviewed")
        with self.assertRaisesRegex(ValueError, "Original sound changed"):
            mod.verified_effects(self.bank, self.game, self.originals)
        self.assertEqual(self.target.read_bytes(), b"unreviewed")

    def test_checkout_uses_the_approved_commit_when_source_advances(self):
        source = self.root / "source"
        source.mkdir()

        def git(*args):
            return subprocess.check_output(
                ["git", "-c", "user.name=Test", "-c", "user.email=test@example.invalid", *args],
                cwd=source, stderr=subprocess.PIPE, text=True,
            ).strip()

        git("init", "-qb", "main")
        (source / "manifest").write_text("approved")
        git("add", "manifest")
        git("commit", "-qm", "approved release")
        approved = git("rev-parse", "HEAD")
        (source / "manifest").write_text("new upload")
        git("commit", "-qam", "new upload")
        ready = self.root / "pinned"
        with patch.object(mod, "REPO", source.as_uri()), patch.object(mod, "SOURCE_REVISION", approved):
            mod.checkout(ready, "test-only")
        self.assertEqual((ready / "manifest").read_text(), "approved")

if __name__ == "__main__":
    unittest.main()
