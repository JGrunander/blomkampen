import json
import pathlib
import subprocess
import sys
import tempfile
import urllib.request
import hashlib

manifest = json.loads(pathlib.Path(sys.argv[1]).read_text())
out = pathlib.Path("audio-import")
out.mkdir(exist_ok=True)
report = {}
for item in manifest["items"]:
    key = item["id"]
    try:
        source = item.get("sourceCandidate", {})
        url = source.get("downloadUrl")
        if not source.get("originalVerified") or not url or not url.startswith("https://"):
            raise ValueError("Verified original license and HTTPS audio URL required")
        with tempfile.TemporaryDirectory() as temp:
            raw = pathlib.Path(temp) / "original"
            with urllib.request.urlopen(url, timeout=30) as response:
                data = response.read(25_000_001)
            if len(data) > 25_000_000 or not data:
                raise ValueError("Invalid source size")
            raw.write_bytes(data)
            result = subprocess.run([sys.executable, "scripts/prepare-object-sound.py",
                str(raw), str(out / (key + ".mp3")), "--start", str(source.get("start",0)),
                "--duration", str(source.get("duration",3)), "--source-url", url,
                "--author", source["author"], "--license", source["reportedLicense"]],
                capture_output=True, text=True)
            report[key] = {"success": result.returncode == 0, "sourceSha256": hashlib.sha256(data).hexdigest(),
                           "log": result.stdout + result.stderr}
    except Exception as exc:
        report[key] = {"success": False, "error": str(exc)}
(out / "report.json").write_text(json.dumps(report, indent=2))
print(json.dumps(report, indent=2))
if not all(row["success"] for row in report.values()):
    sys.exit(1)
