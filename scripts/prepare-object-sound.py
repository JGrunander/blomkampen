#!/usr/bin/env python3
"""Prepare one licensed environmental recording; never marks listening acceptance."""
import argparse
import json
import math
import pathlib
import subprocess
import tempfile

def run(*args):
    return subprocess.run(args, check=True, capture_output=True, text=True)

def measure(path):
    result = run("ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
                 "-af", "loudnorm=I=-23:TP=-3:LRA=7:print_format=json", "-f", "null", "-")
    log = result.stderr
    return json.loads(log[log.rfind("{"):log.rfind("}")+1])

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=pathlib.Path)
    p.add_argument("output", type=pathlib.Path)
    p.add_argument("--start", type=float, default=0)
    p.add_argument("--duration", type=float, default=3)
    p.add_argument("--source-url", required=True)
    p.add_argument("--license", required=True)
    p.add_argument("--author", required=True)
    a = p.parse_args()
    if not 2 <= a.duration <= 5 or a.start < 0:
        p.error("Select a 2–5 second segment with nonnegative start")
    if a.output.exists() or a.source.resolve() == a.output.resolve():
        p.error("Output must be a new file")
    a.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        segment = pathlib.Path(temp) / "segment.wav"
        run("ffmpeg", "-v", "error", "-ss", str(a.start), "-i", str(a.source),
            "-t", str(a.duration), "-ac", "1", "-ar", "48000", str(segment))
        duration = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration",
                             "-of", "default=noprint_wrappers=1:nokey=1", str(segment)).stdout)
        if duration < 2 or duration > 5.01:
            raise ValueError("Source segment outside duration limits")
        shaped = pathlib.Path(temp) / "shaped.wav"
        run("ffmpeg", "-v", "error", "-i", str(segment), "-af",
            f"highpass=f=40,afade=t=in:d=0.12,afade=t=out:st={duration-0.18}:d=0.18", str(shaped))
        before = measure(shaped)
        loudness = float(before["input_i"])
        peak = float(before["input_tp"])
        if not math.isfinite(loudness) or not math.isfinite(peak):
            raise ValueError("Silent or invalid recording")
        gain = min(-23-loudness, -4-peak, 12)
        candidate = pathlib.Path(temp) / "candidate.mp3"
        run("ffmpeg", "-v", "error", "-i", str(shaped), "-af", f"volume={gain}dB",
            "-codec:a", "libmp3lame", "-b:a", "128k", str(candidate))
        after = measure(candidate)
        out_i, out_tp = float(after["input_i"]), float(after["input_tp"])
        passed = math.isfinite(out_i) and math.isfinite(out_tp) and abs(out_i+23)<=3 and out_tp<=-3
        report = {"source":a.source_url,"author":a.author,"license":a.license,
                  "start":a.start,"duration":duration,"gainDb":gain,"before":before,"after":after,
                  "technicalPass":passed,"listeningAccepted":False,"licenseVerified":False}
        print(json.dumps(report, indent=2))
        if not passed:
            raise ValueError("Technical target not met; choose or manually refine segment")
        a.output.write_bytes(candidate.read_bytes())
        a.output.with_suffix(a.output.suffix+".json").write_text(json.dumps(report, indent=2)+"\n")
if __name__ == "__main__":
    main()
