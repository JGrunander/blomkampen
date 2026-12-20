import hashlib
import json
import random
import stat
import subprocess
import sys
import tempfile
import unittest
import warnings
import zipfile
from pathlib import Path
from unittest.mock import patch

import importlib

intake = importlib.import_module("prepare-private-audio-archive")
SCRIPT = Path(__file__).with_name("prepare-private-audio-archive.py")
STAGING = Path(__file__).with_name("stage-approved-assets.mjs")


def digest(data):
    return hashlib.sha256(data).hexdigest()


class ArchiveTest(unittest.TestCase):
    def setUp(self):
        workspace = tempfile.TemporaryDirectory()
        self.addCleanup(workspace.cleanup)
        self.directory = Path(workspace.name)
        self.archive = self.directory / "synthetic.zip"
        self.output = self.directory / "prepared"
        self.manifest = self.directory / "approvals.json"

    def write_zip(self, entries, compression=zipfile.ZIP_DEFLATED):
        with zipfile.ZipFile(self.archive, "w", compression) as archive:
            for name, data in entries:
                archive.writestr(name, data)

    def prepare(self, rows, archive_sha=None):
        self.manifest.write_text(json.dumps({"version": 1, "assets": rows}), encoding="utf-8")
        return subprocess.run(
            [sys.executable, SCRIPT, self.archive, archive_sha or digest(self.archive.read_bytes()),
             "upload", self.manifest, self.output],
            text=True, capture_output=True, check=False,
        )

    def assert_rejected_archive(self, reason):
        result = self.prepare([])
        self.assertEqual(result.returncode, 1)
        self.assertEqual(json.loads(result.stdout), {"error": reason})
        self.assertEqual(result.stderr, "")
        self.assertFalse(self.output.exists())

    def row(self, filename, data, **extra):
        return {
            "id": Path(filename).stem, "bankFile": filename, "kind": "speech", "scope": "sv",
            "state": "ready", "sha256": digest(data), "deliveryAllowed": True,
            "qa": {"passed": True}, "fallback": "original", **extra,
        }

    def test_delivery_entitlement_scope_and_exact_bytes_through_existing_staging(self):
        mp3 = subprocess.run(
            ["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=0.2",
             "-codec:a", "libmp3lame", "-f", "mp3", "pipe:1"],
            capture_output=True, check=True,
        ).stdout
        sv, en, effect, denied, held, unknown = (f"upload/{name}.mp3" for name in
                                                 ("sv-voice", "en-voice", "bicycle_bell", "private-denied",
                                                  "sv-rhyme-015", "private-unknown"))
        self.write_zip([(name, mp3) for name in [sv, en, effect, denied, held, unknown]] +
                       [("upload/index.json", b'{"deliveryAllowed":true}')])
        rows = [self.row(sv, mp3), self.row(en, mp3, scope="en"),
                self.row(effect, mp3, kind="effects", scope="shared"),
                self.row(denied, mp3, id="denied", deliveryAllowed=False), self.row(held, mp3)]
        result = self.prepare(rows)
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertEqual(json.loads(result.stdout), {
            "accepted": 4, "rejected": [{"id": "denied", "reason": "private-delivery-unapproved"}],
            "unmappedAudioMembers": 1,
        })
        self.assertNotIn("upload/", result.stdout)
        self.assertFalse((self.output / "bank" / denied).exists())
        self.assertFalse((self.output / "bank" / unknown).exists())
        self.assertFalse((self.output / "bank" / "upload/index.json").exists())
        staging = ["node", STAGING, self.output / "bank", self.output / "manifest.json"]
        dry_run = subprocess.run([*staging, "--dry-run"], text=True, capture_output=True, check=False)
        self.assertEqual(dry_run.returncode, 1)
        proof = json.loads(dry_run.stdout)
        self.assertEqual(proof["rejected"], [
            {"id": "sv-rhyme-015", "kind": "speech", "reason": "speech-held-for-review"},
        ])
        self.assertEqual({row["id"] for row in proof["accepted"]}, {"sv-voice", "en-voice", "bicycle_bell"})
        candidate = self.output / "manifest.json"
        assets = json.loads(candidate.read_text(encoding="utf-8"))["assets"]
        candidate.write_text(json.dumps({"version": 1, "assets": assets[:-1]}), encoding="utf-8")
        staged = self.directory / "staged"
        subprocess.run([*staging, staged], capture_output=True, check=True)
        index = json.loads((staged / "index.json").read_text(encoding="utf-8"))
        routed = [index["speech"]["sv"]["sv-voice"], index["speech"]["en"]["en-voice"],
                  index["effects"]["bicycle_bell"]]
        for entry in routed:
            self.assertEqual((staged / entry["file"]).read_bytes(), mp3)
            self.assertEqual(entry["fallback"], "original")

    def test_458_member_archive_is_prepared_without_skips_or_changes(self):
        random_bytes = random.Random(731)
        entries = [("upload/bicycle_bell.mp3", random_bytes.randbytes(30_000))] + [
            (f"upload/audio-{i}.mp3", random_bytes.randbytes(30_000)) for i in range(1, 458)]
        self.write_zip(entries + [("upload/index.json", b"{}")])
        self.assertGreater(self.archive.stat().st_size, 13_101_673)
        report = self.prepare([self.row(path, data) for path, data in entries])
        self.assertEqual(report.returncode, 0, report.stdout)
        self.assertEqual(json.loads(report.stdout), {"accepted": 458, "rejected": [], "unmappedAudioMembers": 0})
        for path, original in entries:
            self.assertEqual((self.output / "bank" / path).read_bytes(), original)
        self.assertEqual(len(list((self.output / "bank").rglob("*.mp3"))), 458)

    def test_wrong_archive_sha_is_rejected_before_output(self):
        self.write_zip([("upload/sample.mp3", b"synthetic")])
        report = self.prepare([], "a" * 64)
        self.assertEqual(report.returncode, 1)
        self.assertEqual(json.loads(report.stdout), {"error": "archive-digest-mismatch"})
        self.assertFalse(self.output.exists())

    def test_crc_and_digest_failures_do_not_prevent_other_member_preparation(self):
        damaged, wrong, valid = "upload/bad.mp3", "upload/wrong.mp3", "upload/valid.mp3"
        self.write_zip([(damaged, b"CRC CHECK"), (wrong, b"WRONG HASH"), (valid, b"VALID")], zipfile.ZIP_STORED)
        self.archive.write_bytes(self.archive.read_bytes().replace(b"CRC CHECK", b"CRC ERROR"))
        result = self.prepare([self.row(damaged, b"CRC CHECK"), self.row(wrong, b"EXPECTED"), self.row(valid, b"VALID")])
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertEqual([row["reason"] for row in json.loads(result.stdout)["rejected"]],
                         ["invalid-member-data", "member-digest-mismatch"])
        self.assertEqual(sorted(path.name for path in (self.output / "bank" / "upload").iterdir()), ["valid.mp3"])

    def test_path_escape_case_collision_and_symlink_are_rejected(self):
        symlink = zipfile.ZipInfo("upload/link.mp3")
        symlink.create_system = 3
        symlink.external_attr = (stat.S_IFLNK | 0o777) << 16
        cases = [
            ([("upload/../escape.mp3", b"A")], "unsafe-member-path"),
            ([("/upload/escape.mp3", b"A")], "unsafe-member-path"),
            ([("upload\\escape.mp3", b"A")], "unsafe-member-path"),
            ([("elsewhere/test.mp3", b"A")], "member-outside-approved-root"),
            ([("upload/File.mp3", b"A"), ("upload/file.mp3", b"B")], "duplicate-member-path"),
            ([(symlink, b"../elsewhere.mp3")], "unsupported-member-type"),
            ([("upload/test.mp3", b"A"), ("upload/test.mp3/other.mp3", b"B")], "conflicting-member-path"),
        ]
        for entries, error in cases:
            with self.subTest(error=error, entries=entries):
                self.write_zip(entries)
                self.assert_rejected_archive(error)

    def test_duplicate_central_entries_and_many_entries_are_rejected(self):
        with warnings.catch_warnings():
            warnings.simplefilter("ignore", UserWarning)
            self.write_zip([("upload/file.mp3", b"A"), ("upload/file.mp3", b"B")])
        self.assert_rejected_archive("duplicate-member-path")
        self.write_zip([(f"upload/audio-{i}.mp3", b"A") for i in range(1001)])
        self.assert_rejected_archive("central-directory-limit")

    def test_member_limits_and_large_expansion(self):
        too_large = b"Z" * (5 * 1024 * 1024 + 1)
        too_dense = b"A" * (1024 * 1024)
        self.write_zip([("upload/large.mp3", too_large), ("upload/dense.mp3", too_dense), ("upload/valid.mp3", b"A")])
        result = self.prepare([self.row("upload/large.mp3", too_large),
                               self.row("upload/dense.mp3", too_dense), self.row("upload/valid.mp3", b"A")])
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertEqual([row["reason"] for row in json.loads(result.stdout)["rejected"]],
                         ["member-size-or-ratio-limit"] * 2)
        self.assertEqual((self.output / "bank" / "upload/valid.mp3").read_bytes(), b"A")
        other_output = self.directory / "second"
        with patch.object(intake, "MAX_EXPANDED_BYTES", len(too_large) + len(too_dense)):
            with self.assertRaisesRegex(intake.ArchiveRejected, "expanded-archive-limit"):
                intake.prepare_archive(self.archive, digest(self.archive.read_bytes()), "upload",
                                       {"version": 1, "assets": []}, other_output)
        self.assertFalse(other_output.exists())

    def test_existing_output_cannot_be_overwritten(self):
        self.write_zip([("upload/valid.mp3", b"A")])
        expected = self.row("upload/valid.mp3", b"A")
        self.assertEqual(self.prepare([expected]).returncode, 0)
        first = (self.output / "manifest.json").read_bytes()
        result = self.prepare([])
        self.assertEqual(result.returncode, 1)
        self.assertEqual(json.loads(result.stdout), {"error": "output-already-exists"})
        self.assertEqual((self.output / "manifest.json").read_bytes(), first)


if __name__ == "__main__":
    unittest.main(verbosity=2)
