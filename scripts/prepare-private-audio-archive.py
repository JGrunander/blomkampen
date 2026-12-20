"""Prepare explicitly approved ZIP members for staging in a private workspace."""

import argparse
import hashlib
import json
import re
import stat
import struct
import tempfile
import zipfile
import zlib
from collections import Counter
from pathlib import Path, PurePosixPath

MIB = 1024 * 1024
MAX_ARCHIVE_BYTES = 32 * MIB
MAX_CENTRAL_BYTES = 2 * MIB
MAX_EXPANDED_BYTES = 64 * MIB
MAX_FILE_BYTES = 5 * MIB
MAX_ENTRIES = 1000
MAX_RATIO = 200
CHUNK_BYTES = 64 * 1024
AUDIO_SUFFIXES = {"speech": {".mp3", ".wav"}, "effects": {".mp3"}}
FILE_HASH = re.compile(r"[a-f0-9]{64}")
STABLE_ID = re.compile(r"[a-z0-9][a-z0-9_-]{0,99}")
SAFE_NAME = re.compile(r"[a-zA-Z0-9_./-]{1,240}")
LANGUAGE_TAG = re.compile(r"[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?")


class ArchiveRejected(ValueError):
    """The error message is a reason code safe to include in a report."""


def safe_name(name):
    return (
        isinstance(name, str)
        and SAFE_NAME.fullmatch(name) is not None
        and not set(name.split("/")) & {"", ".", "..", ".git"}
    )


def stream_hash(source, maximum, output=None):
    digest = hashlib.sha256()
    size = 0
    while chunk := source.read(CHUNK_BYTES):
        size += len(chunk)
        if size > maximum:
            raise ArchiveRejected("size-limit")
        if output is not None:
            output.write(chunk)
        digest.update(chunk)
    return digest.hexdigest()


def check_end_record(source):
    # Bound central-directory work before zipfile builds its member table.
    # These inputs are single-disk ZIP files under 32 MiB, so ZIP64 is unnecessary.
    source.seek(0, 2)
    size = source.tell()
    if size > MAX_ARCHIVE_BYTES:
        raise ArchiveRejected("archive-too-large")
    tail_length = min(size, 65_535 + 22)
    source.seek(size - tail_length)
    tail = source.read(tail_length)
    marker = tail.rfind(b"PK\x05\x06")
    if marker < 0 or len(tail) - marker < 22:
        raise ArchiveRejected("invalid-end-record")
    disk, start_disk, disk_count, count, central_size, offset, comment = struct.unpack_from(
        "<4H2LH", tail, marker + 4
    )
    if disk or start_disk or disk_count != count or len(tail) - marker != 22 + comment:
        raise ArchiveRejected("invalid-end-record")
    if count > MAX_ENTRIES or central_size > MAX_CENTRAL_BYTES:
        raise ArchiveRejected("central-directory-limit")
    if offset + central_size != size - tail_length + marker:
        raise ArchiveRejected("invalid-central-directory")
    source.seek(0)
    return count, offset


def inspect_members(archive, expected_count, expected_offset, root):
    entries = archive.infolist()
    if len(entries) != expected_count or archive.start_dir != expected_offset:
        raise ArchiveRejected("invalid-central-directory")
    names = {}
    members = {}
    total = 0
    for entry in entries:
        name = entry.filename.removesuffix("/")
        if entry.orig_filename != entry.filename or not safe_name(name):
            raise ArchiveRejected("unsafe-member-path")
        folded = name.lower()
        if folded in names:
            raise ArchiveRejected("duplicate-member-path")
        names[folded] = entry.is_dir()
        directory = entry.is_dir()
        mode = stat.S_IFMT(entry.external_attr >> 16)
        if mode not in {0, stat.S_IFDIR if directory else stat.S_IFREG}:
            raise ArchiveRejected("unsupported-member-type")
        if entry.flag_bits & 1 or entry.compress_type not in {zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED}:
            raise ArchiveRejected("unsupported-member-encoding")
        if directory and (name == root or root.startswith(name + "/")):
            continue
        if root and not name.startswith(root + "/"):
            raise ArchiveRejected("member-outside-approved-root")
        if directory:
            continue
        total += entry.file_size
        if total > MAX_EXPANDED_BYTES:
            raise ArchiveRejected("expanded-archive-limit")
        members[name] = entry
    for name in names:
        if any(names.get(str(parent)) is False for parent in PurePosixPath(name).parents):
            raise ArchiveRejected("conflicting-member-path")
    return members


def prepare_archive(source_path, expected_sha, root, manifest, output):
    if FILE_HASH.fullmatch(expected_sha) is None:
        raise ArchiveRejected("invalid-archive-digest")
    if root != "." and not safe_name(root):
        raise ArchiveRejected("invalid-approved-root")
    root = "" if root == "." else root
    assets = manifest.get("assets")
    if manifest.get("version") != 1 or not isinstance(assets, list) or not all(isinstance(asset, dict) for asset in assets):
        raise ArchiveRejected("invalid-approval-manifest")

    counts = Counter(asset.get("id") for asset in assets if isinstance(asset.get("id"), str))
    approved = []
    rejected = []
    with source_path.open("rb") as source:
        count, offset = check_end_record(source)
        if stream_hash(source, MAX_ARCHIVE_BYTES) != expected_sha:
            raise ArchiveRejected("archive-digest-mismatch")
        with zipfile.ZipFile(source) as archive, tempfile.TemporaryDirectory(
            prefix=".audio-intake-", dir=output.parent
        ) as directory:
            members = inspect_members(archive, count, offset, root)
            work = Path(directory)
            bank = work / "bank"
            bank.mkdir()
            for asset in assets:
                asset_id = asset.get("id")
                identity = asset_id if isinstance(asset_id, str) and STABLE_ID.fullmatch(asset_id) else None
                reason = "invalid-or-duplicate-id" if not identity or counts[identity] != 1 else stage_member(
                    archive, members, root, asset, bank
                )
                if reason:
                    rejected.append({"id": identity, "reason": reason})
                else:
                    scope = "language-independent" if asset["scope"] == "shared" else asset["scope"]
                    approved.append({**asset, "scope": scope})
            considered = {asset["bankFile"] for asset in assets if safe_name(asset.get("bankFile"))}
            report = {"accepted": len(approved), "rejected": rejected,
                      "unmappedAudioMembers": sum(PurePosixPath(name).suffix.lower() in {".mp3", ".wav"}
                                                  for name in members.keys() - considered)}
            (work / "manifest.json").write_text(json.dumps({"version": 1, "assets": approved}), encoding="utf-8")
            (work / "report.json").write_text(json.dumps(report), encoding="utf-8")
            if output.exists() or output.is_symlink():
                raise ArchiveRejected("output-already-exists")
            work.rename(output)
    return report


def stage_member(archive, members, root, asset, bank):
    kind = asset.get("kind")
    if kind not in ("speech", "effects"):
        return "unsupported-audio-kind"
    scope = asset.get("scope")
    if kind == "speech":
        valid_scope = isinstance(scope, str) and LANGUAGE_TAG.fullmatch(scope) is not None
    else:
        valid_scope = scope in {"language-independent", "shared"}
    if not valid_scope:
        return "invalid-audio-scope"
    if asset.get("deliveryAllowed") is not True:
        return "private-delivery-unapproved"
    qa = asset.get("qa")
    if (asset.get("state") != "ready" or not isinstance(qa, dict) or qa.get("passed") is not True
            or qa.get("rejected") is True or not asset.get("fallback")):
        return "qa-or-fallback-missing"
    name = asset.get("bankFile")
    if not safe_name(name) or (root and not name.startswith(root + "/")):
        return "invalid-approved-member-path"
    if PurePosixPath(name).suffix.lower() not in AUDIO_SUFFIXES[kind]:
        return "unsupported-audio-format"
    expected_sha = asset.get("sha256")
    if not isinstance(expected_sha, str) or FILE_HASH.fullmatch(expected_sha) is None:
        return "invalid-approved-member-digest"
    entry = members.get(name)
    if entry is None:
        return "missing-approved-member"
    if entry.file_size > MAX_FILE_BYTES or entry.file_size > MAX_RATIO * max(1, entry.compress_size):
        return "member-size-or-ratio-limit"

    target = bank / name
    # Two distinct IDs may intentionally use the same validated file. Never
    # replace a previously accepted member when the second approval is wrong.
    if target.exists():
        return None if target_hash(target) == expected_sha else "member-digest-mismatch"
    target.parent.mkdir(parents=True, exist_ok=True)
    try:
        with archive.open(entry) as member, target.open("xb") as destination:
            actual = stream_hash(member, MAX_FILE_BYTES, destination)
        if actual == expected_sha:
            return None
        reason = "member-digest-mismatch"
    except (ArchiveRejected, zipfile.BadZipFile, EOFError, zlib.error):
        reason = "invalid-member-data"
    target.unlink(missing_ok=True)
    return reason


def target_hash(target):
    with target.open("rb") as file:
        return stream_hash(file, MAX_FILE_BYTES)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("sha256")
    parser.add_argument("root", help="Approved path prefix inside the ZIP, or . for the ZIP root")
    parser.add_argument("approvals", type=Path, help="Trusted asset-delivery manifest outside the ZIP")
    parser.add_argument("output", type=Path, help="New directory inside the private workspace")
    args = parser.parse_args()
    try:
        with args.approvals.open("rb") as approvals:
            raw_manifest = approvals.read(MAX_CENTRAL_BYTES + 1)
        if len(raw_manifest) > MAX_CENTRAL_BYTES:
            raise ArchiveRejected("approval-manifest-too-large")
        manifest = json.loads(raw_manifest)
        if not isinstance(manifest, dict):
            raise ArchiveRejected("invalid-approval-manifest")
        result = prepare_archive(args.archive, args.sha256, args.root, manifest, args.output)
    except ArchiveRejected as error:
        print(json.dumps({"error": str(error)}))
        return 1
    except (OSError, ValueError, zipfile.BadZipFile, EOFError):
        print(json.dumps({"error": "unreadable-private-input-or-output"}))
        return 1
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
