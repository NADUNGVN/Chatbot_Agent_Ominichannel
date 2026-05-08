#!/usr/bin/env python3
"""
enhance_v1.py  —  Variant 1: Denoise + Sharpen
Dùng bởi test-image-fetch.js qua child_process.execFile
Usage: python3 enhance_v1.py <src_image_path> <out_dir>
Output: JSON line gồm file, sizeKB, sharpnessBefore, sharpnessAfter, sharpnessGain
"""
import sys
import json
from pathlib import Path

try:
    from PIL import Image, ImageFilter, ImageEnhance
    import cv2
    import numpy as np
except ImportError as e:
    print(json.dumps({"ok": False, "error": str(e)}))
    sys.exit(1)

def sharpness(img):
    arr = cv2.cvtColor(np.array(img.convert("RGB")), cv2.COLOR_RGB2GRAY)
    return round(float(cv2.Laplacian(arr, cv2.CV_64F).var()), 2)

def enhance_v1(src: Path, out_dir: Path) -> dict:
    img = Image.open(src).convert("RGB")
    score_before = sharpness(img)

    # Denoise
    arr = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
    arr = cv2.fastNlMeansDenoisingColored(arr, None, h=6, hColor=6,
                                           templateWindowSize=7, searchWindowSize=21)
    img = Image.fromarray(cv2.cvtColor(arr, cv2.COLOR_BGR2RGB))

    # Sharpen
    img = ImageEnhance.Sharpness(img).enhance(1.6)
    img = img.filter(ImageFilter.UnsharpMask(radius=2, percent=150, threshold=3))

    # Save
    out_name = src.stem + "_enhanced.jpg"
    out_path = out_dir / out_name
    img.convert("RGB").save(out_path, "JPEG", quality=93, subsampling=0, optimize=True)

    score_after = sharpness(img)
    size_kb = round(out_path.stat().st_size / 1024, 1)

    return {
        "file":            out_name,
        "sizeKB":          size_kb,
        "sharpnessBefore": score_before,
        "sharpnessAfter":  score_after,
        "sharpnessGain":   round(score_after - score_before, 2),
    }

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"ok": False, "error": "Usage: enhance_v1.py <src> <out_dir>"}))
        sys.exit(1)

    src_path = Path(sys.argv[1])
    out_dir  = Path(sys.argv[2])
    out_dir.mkdir(parents=True, exist_ok=True)

    try:
        result = enhance_v1(src_path, out_dir)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"ok": False, "error": str(e)}))
        sys.exit(1)
