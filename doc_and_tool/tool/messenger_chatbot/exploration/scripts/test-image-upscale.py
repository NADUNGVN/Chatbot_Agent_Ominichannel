#!/usr/bin/env python3
"""
test-image-upscale.py
Nâng chất lượng ảnh đã tải từ Messenger bằng:
  - Lanczos resize (không cần GPU, nhanh)
  - OpenCV Super Resolution (EDSR/ESPCN nếu model có sẵn)
Chạy: python3 exploration/scripts/test-image-upscale.py
"""

import os
import sys
import json
import time
from pathlib import Path

try:
    from PIL import Image, ImageFilter, ImageEnhance
except ImportError:
    print("❌ Thiếu Pillow. Cài: pip3 install Pillow")
    sys.exit(1)

try:
    import cv2
    import numpy as np
    HAS_CV2 = True
except ImportError:
    HAS_CV2 = False
    print("⚠️  OpenCV không có sẵn — chỉ dùng Pillow")

BASE_DIR    = Path(__file__).parent.parent
IMAGES_DIR  = BASE_DIR / "data" / "images"
OUT_DIR     = BASE_DIR / "data" / "images_upscaled"
DATA_FILE   = BASE_DIR / "data" / "image-fetch-results.json"
RESULTS_OUT = BASE_DIR / "data" / "upscale-results.json"

OUT_DIR.mkdir(parents=True, exist_ok=True)

# ── helpers ───────────────────────────────────────────────────
def fmt_size(path):
    kb = Path(path).stat().st_size / 1024
    return f"{kb:.1f} KB"

def quality_score(img: Image.Image) -> float:
    """Ước tính độ nét bằng Laplacian variance (cao = nét hơn)."""
    if not HAS_CV2:
        return -1.0
    arr = cv2.cvtColor(np.array(img.convert("RGB")), cv2.COLOR_RGB2GRAY)
    return float(cv2.Laplacian(arr, cv2.CV_64F).var())

def upscale_lanczos(img: Image.Image, scale: int = 2) -> Image.Image:
    """Resize bằng Lanczos — chất lượng tốt nhất trong PIL."""
    w, h = img.size
    return img.resize((w * scale, h * scale), Image.LANCZOS)

def upscale_cv2_cubic(img: Image.Image, scale: int = 2) -> Image.Image:
    """Resize bằng INTER_CUBIC của OpenCV."""
    arr = np.array(img)
    h, w = arr.shape[:2]
    up = cv2.resize(arr, (w * scale, h * scale), interpolation=cv2.INTER_CUBIC)
    return Image.fromarray(up)

def sharpen_pil(img: Image.Image, factor: float = 1.8) -> Image.Image:
    """Tăng độ nét nhẹ bằng ImageEnhance."""
    return ImageEnhance.Sharpness(img).enhance(factor)

def unsharp_mask(img: Image.Image, radius=2, percent=150, threshold=3) -> Image.Image:
    """Unsharp mask — kỹ thuật phổ biến trong xử lý ảnh để làm nét."""
    return img.filter(ImageFilter.UnsharpMask(radius=radius, percent=percent, threshold=threshold))

def denoise_cv2(img: Image.Image) -> Image.Image:
    """Giảm nhiễu JPEG bằng fastNlMeansDenoisingColored."""
    if not HAS_CV2:
        return img
    arr = cv2.cvtColor(np.array(img.convert("RGB")), cv2.COLOR_RGB2BGR)
    denoised = cv2.fastNlMeansDenoisingColored(arr, None, h=6, hColor=6, templateWindowSize=7, searchWindowSize=21)
    return Image.fromarray(cv2.cvtColor(denoised, cv2.COLOR_BGR2RGB))

def save_jpg(img: Image.Image, path: Path, quality: int = 92) -> Path:
    img.convert("RGB").save(path, "JPEG", quality=quality, subsampling=0, optimize=True)
    return path

# ── main ──────────────────────────────────────────────────────
def process_image(src_path: Path) -> dict:
    stem  = src_path.stem
    print(f"\n  📷 {src_path.name}")

    original = Image.open(src_path).convert("RGB")
    orig_w, orig_h = original.size
    orig_score = quality_score(original)
    orig_kb    = src_path.stat().st_size / 1024

    print(f"     Gốc: {orig_w}×{orig_h}px  {orig_kb:.1f}KB  sharpness={orig_score:.1f}")

    results = {
        "source": src_path.name,
        "original": {
            "width": orig_w, "height": orig_h,
            "sizeKB": round(orig_kb, 1),
            "sharpnessScore": round(orig_score, 2),
        },
        "variants": []
    }

    # ── Variant 1: Denoise + Sharpen (same size, better quality) ──
    print("     🔧 Variant 1: Denoise + Sharpen (kích thước gốc)...", end="", flush=True)
    t0 = time.time()
    v1 = sharpen_pil(denoise_cv2(original), factor=1.6)
    v1 = unsharp_mask(v1)
    p1 = save_jpg(v1, OUT_DIR / f"{stem}_v1_sharpen.jpg", quality=93)
    dt = time.time() - t0
    s1 = quality_score(v1)
    print(f" OK  {fmt_size(p1)}  sharpness={s1:.1f}  ({dt:.1f}s)")
    results["variants"].append({
        "name": "denoise_sharpen", "file": p1.name,
        "width": v1.size[0], "height": v1.size[1],
        "sizeKB": round(p1.stat().st_size/1024, 1),
        "sharpnessScore": round(s1, 2),
        "sharpnessGain": round(s1 - orig_score, 2),
    })

    # ── Variant 2: Lanczos 2× ─────────────────────────────────
    print("     🔧 Variant 2: Lanczos 2× upscale...", end="", flush=True)
    t0 = time.time()
    v2 = upscale_lanczos(original, scale=2)
    v2 = unsharp_mask(v2, radius=1, percent=120)
    p2 = save_jpg(v2, OUT_DIR / f"{stem}_v2_lanczos2x.jpg", quality=88)
    dt = time.time() - t0
    s2 = quality_score(v2)
    print(f" OK  {fmt_size(p2)}  {v2.size[0]}×{v2.size[1]}px  sharpness={s2:.1f}  ({dt:.1f}s)")
    results["variants"].append({
        "name": "lanczos_2x", "file": p2.name,
        "width": v2.size[0], "height": v2.size[1],
        "sizeKB": round(p2.stat().st_size/1024, 1),
        "sharpnessScore": round(s2, 2),
        "sharpnessGain": round(s2 - orig_score, 2),
    })

    # ── Variant 3: OpenCV Cubic 2× + Denoise + Sharpen ────────
    if HAS_CV2:
        print("     🔧 Variant 3: OpenCV Cubic 2× + Denoise + Sharpen...", end="", flush=True)
        t0 = time.time()
        v3 = upscale_cv2_cubic(original, scale=2)
        v3 = denoise_cv2(v3)
        v3 = sharpen_pil(v3, factor=1.5)
        v3 = unsharp_mask(v3, radius=1, percent=110)
        p3 = save_jpg(v3, OUT_DIR / f"{stem}_v3_cubic2x_sharp.jpg", quality=88)
        dt = time.time() - t0
        s3 = quality_score(v3)
        print(f" OK  {fmt_size(p3)}  {v3.size[0]}×{v3.size[1]}px  sharpness={s3:.1f}  ({dt:.1f}s)")
        results["variants"].append({
            "name": "cubic_2x_sharp", "file": p3.name,
            "width": v3.size[0], "height": v3.size[1],
            "sizeKB": round(p3.stat().st_size/1024, 1),
            "sharpnessScore": round(s3, 2),
            "sharpnessGain": round(s3 - orig_score, 2),
        })

    # ── Chọn best variant ──────────────────────────────────────
    best = max(results["variants"], key=lambda v: v["sharpnessScore"])
    results["bestVariant"] = best["name"]
    results["bestFile"]    = best["file"]
    print(f"\n     ✅ Best: {best['name']}  sharpness +{best['sharpnessGain']:.1f}  →  {best['file']}")

    return results


def main():
    print("\n" + "═"*60)
    print("  IMAGE UPSCALE TEST — Messenger photos")
    print(f"  {__import__('datetime').datetime.now().strftime('%H:%M:%S %d/%m/%Y')}")
    print("═"*60)

    # Lấy danh sách ảnh đã download (không phải preview)
    src_images = [
        p for p in IMAGES_DIR.glob("*.jpg")
        if "_preview" not in p.stem and "_v" not in p.stem
    ]

    if not src_images:
        print("❌ Không tìm thấy ảnh trong exploration/data/images/")
        print("   Chạy trước: npm run fetch-images")
        sys.exit(1)

    print(f"\n  Tìm thấy {len(src_images)} ảnh gốc cần xử lý")
    print(f"  Output: {OUT_DIR}")

    all_results = []
    for img_path in sorted(src_images):
        r = process_image(img_path)
        all_results.append(r)

    # ── Lưu kết quả ───────────────────────────────────────────
    out = {
        "processedAt": __import__('datetime').datetime.utcnow().isoformat() + "Z",
        "totalImages": len(all_results),
        "outputDir": str(OUT_DIR),
        "results": all_results,
    }
    RESULTS_OUT.write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"\n{'─'*60}")
    print("KẾT QUẢ")
    print("─"*60)
    for r in all_results:
        best = next(v for v in r["variants"] if v["name"] == r["bestVariant"])
        orig = r["original"]
        print(f"  {r['source']}")
        print(f"    Gốc  : {orig['width']}×{orig['height']}  {orig['sizeKB']}KB  sharpness={orig['sharpnessScore']}")
        print(f"    Best : {best['file']}  {best['width']}×{best['height']}  {best['sizeKB']}KB  sharpness={best['sharpnessScore']}  (+{best['sharpnessGain']})")
    print(f"\n  📁 Ảnh output : exploration/data/images_upscaled/")
    print(f"  📄 Metadata   : exploration/data/upscale-results.json")
    print("─"*60 + "\n")


if __name__ == "__main__":
    main()
