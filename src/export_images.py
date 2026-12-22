"""Export photos for the site: AVIF in several widths, plus WebP for older browsers.

Usage: python3 src/export_images.py photo.png [photo2.png ...]
The file name becomes the image name used in content.mjs. Needs Pillow 11.3 or later.
"""
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img"
MANIFEST = ROOT / "src" / "images.json"
WIDTHS = (400, 640, 900)
MAX_WIDTH = 1280


def scaled(photo, width):
    if width >= photo.width:
        return photo
    return photo.resize((width, round(photo.height * width / photo.width)), Image.LANCZOS)


def export(path):
    path = Path(path)
    name = path.stem
    photo = scaled(Image.open(path).convert("RGB"), MAX_WIDTH)
    for width in [w for w in WIDTHS if w < photo.width]:
        scaled(photo, width).save(OUT / f"{name}-{width}.avif", quality=58, speed=4)
    photo.save(OUT / f"{name}.avif", quality=58, speed=4)
    scaled(photo, 640).save(OUT / f"{name}-640.webp", quality=76, method=6)
    photo.save(OUT / f"{name}.webp", quality=76, method=6)
    return name, list(photo.size)


if __name__ == "__main__":
    sizes = json.loads(MANIFEST.read_text())
    with ThreadPoolExecutor(4) as pool:
        sizes.update(pool.map(export, sys.argv[1:]))
    MANIFEST.write_text(json.dumps(dict(sorted(sizes.items())), indent=1) + "\n")
