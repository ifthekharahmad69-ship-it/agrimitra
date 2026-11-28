"""Generates the PWA icons into frontend/public/icons. Run: python scripts/make_icons.py (needs Pillow)."""
import math
import pathlib

from PIL import Image, ImageDraw

OUT = pathlib.Path(__file__).resolve().parent.parent / "public" / "icons"
OUT.mkdir(parents=True, exist_ok=True)


def icon(size: int, maskable: bool = False) -> Image.Image:
    img = Image.new("RGB", (size, size), "#265c2f")
    d = ImageDraw.Draw(img)
    pad = size * (0.26 if maskable else 0.18)
    cx = cy = size / 2
    r = (size - 2 * pad) / 2
    t = math.radians(40)
    pts = []
    for deg in range(0, 361, 4):
        a = math.radians(deg)
        x, y = math.cos(a) * r * 0.62, math.sin(a) * r
        pts.append((cx + x * math.cos(t) - y * math.sin(t), cy + x * math.sin(t) + y * math.cos(t)))
    d.polygon(pts, fill="#f3f8ee")
    d.line(
        [(cx + r * math.sin(t), cy - r * math.cos(t)), (cx - r * math.sin(t), cy + r * math.cos(t))],
        fill="#265c2f",
        width=max(2, size // 40),
    )
    return img


icon(192).save(OUT / "icon-192.png")
icon(512).save(OUT / "icon-512.png")
icon(512, maskable=True).save(OUT / "icon-maskable-512.png")
icon(180).save(OUT / "apple-touch-icon.png")
print("icons written to", OUT)
