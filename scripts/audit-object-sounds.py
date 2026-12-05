import json
import pathlib
import subprocess
import sys
import importlib.util

spec = importlib.util.spec_from_file_location("prepare", pathlib.Path(__file__).with_name("prepare-object-sound.py"))
prepare = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prepare)
root = pathlib.Path("src/assets/bornholmslek/ljud")
out = pathlib.Path("audio-audit")
out.mkdir(exist_ok=True)
report = {}
for name in ("phone", "piano", "drum", "clock", "flute", "siren", "engine", "guitar", "dog"):
    path = root / (name + ".mp3")
    try:
        duration = float(prepare.run("ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path)).stdout)
        report[name] = {"duration": duration, "measurement": prepare.measure(path),
                        "listeningAccepted": False}
    except Exception as exc:
        report[name] = {"error": str(exc)}
(out / "report.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
if any("error" in row for row in report.values()):
    sys.exit(1)
