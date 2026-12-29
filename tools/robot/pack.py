"""Turns the rendered pictures into the files the site loads: pack.py <frames folder> <output folder>"""
import io, struct, sys
from pathlib import Path
from PIL import Image

frames, out = Path(sys.argv[1]), Path(sys.argv[2])
YAW, PITCH = 15, 5                                      # keep in step with GRID in src/components/robot/frames.ts
HEAD = (0.24, 0.0, 0.52, 0.53)                          # and with HEAD in painter.ts
SIZES = {"large": (1100, 88), "small": (700, 84)}       # width, quality


def encode(picture, size, quality):
    if picture.size != size: picture = picture.resize(size, Image.LANCZOS)
    data = io.BytesIO()
    picture.save(data, "WEBP", quality=quality, alpha_quality=90, method=6)
    return data.getvalue()


out.mkdir(parents=True, exist_ok=True)
poses = sorted(((p, y) for p in range(PITCH) for y in range(YAW)), key=lambda q: (abs(q[0] - PITCH // 2) * 2 + abs(q[1] - YAW // 2), q))
for kind, mode in (("photo", "RGBA"), ("xray", "L")):
    files = [frames / f"{kind}_{p}_{y:02d}.png" for p, y in poses]
    missing = [f.name for f in files if not f.exists()]
    if missing: print(f"{kind}: {len(missing)} poses missing, skipped"); continue
    heads, body = [Image.open(f).convert(mode) for f in files], Image.open(frames / f"{kind}_body.png").convert(mode)
    for name, (width, quality) in SIZES.items():
        still = encode(body, (width, width), 97)
        size = (round(HEAD[2] * width), round(HEAD[3] * width))
        shots = [encode(h, size, quality) for h in heads]
        table = struct.pack("<I", len(shots)) + b"".join(struct.pack("<HHI", p, y, len(s)) for (p, y), s in zip(poses, shots))
        (out / f"{name}-{kind}-body.webp").write_bytes(still)
        (out / f"{name}-{kind}-poses.bin").write_bytes(table + b"".join(shots))
        print(f"{name} {kind}: body {len(still) // 1024} KB, {len(shots)} poses {(len(table) + sum(map(len, shots))) // 1024} KB")
