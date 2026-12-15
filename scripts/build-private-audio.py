"""Private, read-only delivery of explicitly approved audio to an ephemeral build."""
import contextlib
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import zipfile

REPO = "https://github.com/JGrunander/blomkampen-audio.git"
MANIFEST = "docs/content-review/material-intake-approvals.json"
# Exact audio approval revision and public originals for this release. Later
# uploads stay out of an ordinary web rebuild until their own QA and handoff.
SOURCE_REVISION = "603de36fdf4e24859a822dd1cb2a5ab18a9812ea"
ORIGINALS = {
    "bee": "57640f1e0af48cd366271abb2f470b5ae5ff597e",
    "bird": "3362f7eabbd6b702ef5b734add67e037ef023af4",
    "cow": "ddddd6a30759b09513b2c7538adf47a6e432bca4",
    "duck": "c263488b18ae7c23313bcb12babda39ad7cae8d1",
    "engine": "b1fab0f536da734315431ff3ec6100bdb89c471f",
    "horse": "1c75d2cb6830899531eb8223646170e9b87f46d5",
    "sheep": "3ba70fef2a1288b15c54281234b9e8cca8007eb1",
}
MAX_ARCHIVE = 64 * 1024 * 1024
MAX_MEMBER = 512 * 1024
HASH = re.compile(r"[0-9a-f]{64}")
SHA = re.compile(r"[0-9a-f]{40}")

def digest(data):
    return hashlib.sha256(data).hexdigest()

def git_blob(data):
    return hashlib.sha1(f"blob {len(data)}\0".encode() + data).hexdigest()

def verified_effects(bank, game, originals=ORIGINALS):
    manifest = json.loads((bank / MANIFEST).read_text())
    if manifest.get("version") != 1 or not isinstance(manifest.get("archives"), list):
        raise ValueError("Invalid manifest")
    result = {}
    seen = set()
    for archive in manifest["archives"]:
        members = archive["members"]
        approved = [m for m in members if m.get("kind") == "effects"
                    and m.get("deliveryAllowed") is True
                    and m.get("state") in {"ready", "integrated", "production-verified"}
                    and m.get("qa", {}).get("passed") is True
                    and m.get("qa", {}).get("rejected") is not True
                    and m.get("deliveryMode") == "private-build-only"]
        if not approved:
            continue
        name = archive["path"]
        if Path(name).name != name or not name.endswith(".zip"):
            raise ValueError("Unexpected archive path")
        src = bank / name
        if not src.is_file() or src.is_symlink() or src.stat().st_size > MAX_ARCHIVE:
            raise ValueError("Unexpected archive")
        data = src.read_bytes()
        if (not HASH.fullmatch(archive.get("sha256", "")) or digest(data) != archive["sha256"]
            or not SHA.fullmatch(archive.get("blob", "")) or git_blob(data) != archive["blob"]):
            raise ValueError("Unverified archive")
        with zipfile.ZipFile(src) as z:
            for m in approved:
                ident = m["id"]
                target = f"src/assets/bornholmslek/ljud/{ident}.mp3"
                if ident not in originals or ident in seen or m.get("target") != target or m.get("scope") not in {"shared", "language-independent"}:
                    raise ValueError("Unexpected or duplicate effect mapping")
                seen.add(ident)
                dest = game / target
                if not dest.is_file() or dest.is_symlink() or not dest.resolve().is_relative_to(game.resolve()):
                    raise ValueError("Missing or unsafe original")
                if git_blob(dest.read_bytes()) != originals[ident]:
                    raise ValueError("Original sound changed after release approval")
                member = m["bankFile"]
                if not member.endswith(".mp3") or len([i for i in z.infolist() if i.filename == member]) != 1:
                    raise ValueError("Unexpected or duplicate member")
                info = z.getinfo(member)
                if info.is_dir() or not 0 < info.file_size <= MAX_MEMBER:
                    raise ValueError("Unexpected member size")
                audio = z.read(info)
                if not HASH.fullmatch(m.get("sha256", "")) or digest(audio) != m["sha256"]:
                    raise ValueError("Unverified member")
                result[dest] = audio
    return result

@contextlib.contextmanager
def stage(replacements):
    originals = {p: p.read_bytes() for p in replacements}
    try:
        for path, data in replacements.items():
            path.write_bytes(data)
        yield
    finally:
        for path, data in originals.items():
            path.write_bytes(data)

def checkout(bank, token):
    # The token is not in the URL or command line. It is never persisted in Git.
    import base64
    env = os.environ.copy()
    env.pop("BLOMKAMPEN_AUDIO_TOKEN", None)
    env.update(GIT_CONFIG_COUNT="1", GIT_CONFIG_KEY_0="http.https://github.com/.extraheader",
               GIT_CONFIG_VALUE_0="AUTHORIZATION: basic " + base64.b64encode(("x-access-token:" + token).encode()).decode(),
               GIT_TERMINAL_PROMPT="0")
    bank.mkdir()
    options = dict(cwd=bank, env=env, stderr=subprocess.DEVNULL, check=True, timeout=180)
    subprocess.run(["git", "init", "-q"], stdout=subprocess.DEVNULL, **options)
    subprocess.run(["git", "fetch", "-q", "--depth=1", "--no-tags", REPO, SOURCE_REVISION],
                   stdout=subprocess.DEVNULL, **options)
    subprocess.run(["git", "checkout", "-q", "--detach", "FETCH_HEAD"], stdout=subprocess.DEVNULL, **options)
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=bank,
                                      stderr=subprocess.DEVNULL, text=True, timeout=20).strip()
    if revision != SOURCE_REVISION:
        raise ValueError("Private source revision differs from release approval")

def verify_dist(game, replacements):
    # Existing Vite imports emit these MP3s as hashed assets. Check exact bytes,
    # not just filenames; do not print contents or private paths.
    expected = {digest(data) for data in replacements.values()}
    found = {digest(p.read_bytes()) for p in (game / "dist").rglob("*.mp3")}
    if not expected.issubset(found):
        raise ValueError("Approved replacements missing from dist")

def run():
    game = Path.cwd()
    token = os.environ.get("BLOMKAMPEN_AUDIO_TOKEN")
    child_env = os.environ.copy()
    child_env.pop("BLOMKAMPEN_AUDIO_TOKEN", None)
    if not token:
        print("Private audio is not enabled; using original audio.", flush=True)
        return subprocess.call(["npm", "run", "build:base"], env=child_env)
    with tempfile.TemporaryDirectory(prefix="blomkampen-audio-") as temp:
        bank = Path(temp) / "source"
        checkout(bank, token)
        replacements = verified_effects(bank, game)
        if len(replacements) != len(ORIGINALS):
            raise ValueError("Approved effect release is incomplete")
        print(f"Verified {len(replacements)} private effect mappings for this build.", flush=True)
        with stage(replacements):
            result = subprocess.call(["npm", "run", "build:base"], env=child_env)
            if result:
                return result
            verify_dist(game, replacements)
        print(f"Verified {len(replacements)} approved effect files in dist; original checkout restored.", flush=True)
        return 0

if __name__ == "__main__":
    try:
        sys.exit(run())
    except Exception:
        # Never leak source metadata, raw audio, token, or private paths to logs.
        print("Private audio build preflight failed; publish nothing from this build.", file=sys.stderr)
        sys.exit(1)
