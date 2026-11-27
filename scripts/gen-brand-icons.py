"""Regenerate Imovix favicon/icons and Next OG image files from public/symbol.png + public/og.png."""
from __future__ import annotations

import struct
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
NAVY = (11, 27, 50, 255)


def with_bg(img: Image.Image, size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), NAVY)
    pad = int(size * 0.08) if size >= 128 else 0
    target = size - pad * 2
    resized = img.resize((target, target), Image.Resampling.LANCZOS)
    canvas.paste(resized, (pad, pad), resized)
    return canvas


def save_png(img: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGBA").save(path, "PNG", optimize=True)
    print(f"wrote {path.relative_to(ROOT)} {img.size} {path.stat().st_size}b")


def write_ico(path: Path, images: list[Image.Image]) -> None:
    raws: list[tuple[int, int, bytes]] = []
    for im in images:
        w, h = im.size
        rgba = im.convert("RGBA").tobytes()
        rows: list[bytes] = []
        for y in range(h - 1, -1, -1):
            row = bytearray()
            for x in range(w):
                i = (y * w + x) * 4
                r, g, b, a = rgba[i], rgba[i + 1], rgba[i + 2], rgba[i + 3]
                row.extend((b, g, r, a))
            rows.append(bytes(row))
        xor = b"".join(rows)
        mask_row_bytes = ((w + 31) // 32) * 4
        and_mask = bytes(mask_row_bytes * h)
        dib = struct.pack(
            "<IIIHHIIIIII",
            40,
            w,
            h * 2,
            1,
            32,
            0,
            len(xor) + len(and_mask),
            0,
            0,
            0,
            0,
        )
        raws.append((w, h, dib + xor + and_mask))

    count = len(raws)
    offset = 6 + count * 16
    header = struct.pack("<HHH", 0, 1, count)
    entries = b""
    data = b""
    for w, h, blob in raws:
        entries += struct.pack(
            "<BBBBHHII",
            w if w < 256 else 0,
            h if h < 256 else 0,
            0,
            0,
            1,
            32,
            len(blob),
            offset + len(data),
        )
        data += blob
    path.write_bytes(header + entries + data)
    print(f"wrote {path.relative_to(ROOT)} {path.stat().st_size}b")


def main() -> None:
    symbol = Image.open(ROOT / "public" / "symbol.png").convert("RGBA")
    og = Image.open(ROOT / "public" / "og.png").convert("RGBA")

    sizes = {
        "public/icons/icon-192.png": 192,
        "public/icons/icon-512.png": 512,
        "public/icons/apple-touch-icon.png": 180,
        "public/apple-icon.png": 180,
        "app/apple-icon.png": 180,
        "public/icon-light-32x32.png": 32,
        "public/icon-dark-32x32.png": 32,
        "app/icon.png": 512,
    }
    for rel, size in sizes.items():
        save_png(with_bg(symbol, size), ROOT / rel)

    ico_imgs = [with_bg(symbol, s) for s in (16, 32, 48)]
    write_ico(ROOT / "public" / "favicon.ico", ico_imgs)
    write_ico(ROOT / "app" / "favicon.ico", ico_imgs)

    for dest in ("app/opengraph-image.png", "app/twitter-image.png"):
        path = ROOT / dest
        og.save(path, "PNG", optimize=True)
        print(f"wrote {dest} {path.stat().st_size}b")

    og.save(ROOT / "public" / "og.png", "PNG", optimize=True)
    print(f"refreshed public/og.png {(ROOT / 'public' / 'og.png').stat().st_size}b")

    svg = """<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" fill="none">
  <rect width="512" height="512" rx="96" fill="#0B1B32"/>
  <path d="M112 128H272V192H176V320H112V128Z" fill="#3B82F6"/>
  <path d="M240 160H400V352H240V288H336V160H240Z" fill="#06B6D4"/>
</svg>
"""
    (ROOT / "public" / "icon.svg").write_text(svg, encoding="utf-8")
    print("wrote public/icon.svg")


if __name__ == "__main__":
    main()
