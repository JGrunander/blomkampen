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
preview = out / "preview"
preview.mkdir(exist_ok=True)
preview = out / "preview"
preview.mkdir(exist_ok=True)
for name in ("phone", "piano", "drum", "clock", "flute", "siren", "engine", "guitar", "dog"):
    path = root / (name + ".mp3")
    try:
        duration = float(prepare.run("ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path)).stdout)
        before = prepare.measure(path)
        # Keep short existing sounds intact; no artificial repetition or padding.
        target = preview / (name + ".mp3")
        gain = min(-23-float(before["input_i"]), -4-float(before["input_tp"]), 0)
        prepare.run("ffmpeg", "-y", "-v", "error", "-i", str(path), "-af",
                    f"volume={gain}dB,afade=t=in:d=0.12,afade=t=out:st={duration-0.18}:d=0.18",
                    "-codec:a", "libmp3lame", "-b:a", "128k", str(target))
        after = prepare.measure(target)
        report[name] = {"duration": duration, "measurement": before, "previewMeasurement": after,
                        "gainDb": gain, "technicalPass": abs(float(after["input_i"])+23)<=3 and float(after["input_tp"])<=-3,
                        "listeningAccepted": False}
    except Exception as exc:
        report[name] = {"error": str(exc)}
(out / "report.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
if any("error" in row for row in report.values()):
    sys.exit(1)
