#!/usr/bin/env python3
"""Offline audit only: exact white, opaque WebP canvas borders, not motif approval."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image


def inspect(path: Path, band: int = 4) -> dict:
    raw = path.read_bytes()
    result = {"file": path.name, "sha256": hashlib.sha256(raw).hexdigest()}
    try:
        with Image.open(path) as image:
            result.update(format=image.format, size=list(image.size), frames=getattr(image, "n_frames", 1))
            rgba = image.convert("RGBA")
            w, h = rgba.size
            pixels = rgba.load()
            edge = [pixels[x, y] for y in range(h) for x in range(w)
                    if x < band or y < band or x >= w-band or y >= h-band]
            nonwhite = sum(p != (255, 255, 255, 255) for p in edge)
            result.update(border_pixels=len(edge), border_nonwhite=nonwhite,
                          corner_rgba=[list(pixels[x,y]) for x,y in ((0,0),(w-1,0),(0,h-1),(w-1,h-1))],
                          nonopaque_pixels=sum(p[3] != 255 for p in rgba.getdata()))
            result["technical_pass"] = (image.format == "WEBP" and image.size == (384,384)
                 and result["frames"] == 1 and nonwhite == 0 and result["nonopaque_pixels"] == 0)
    except (OSError, ValueError) as error:
        result.update(technical_pass=False, error=str(error))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--json", type=Path, help="Optional report file; no image files are changed")
    args = parser.parse_args()
    files = sorted(args.directory.glob("spraklekar-*.webp"))
    rows = [inspect(path) for path in files]
    report = {"count": len(rows), "technical_pass": sum(row["technical_pass"] for row in rows),
              "visual_or_production_approval": False, "files": rows}
    rendered = json.dumps(report, ensure_ascii=False, indent=2)
    if args.json:
        args.json.write_text(rendered+"\n", encoding="utf-8")
    else:
        print(rendered)
    return 0 if rows and all(row["technical_pass"] for row in rows) else 1


if __name__ == "__main__":
    raise SystemExit(main())
