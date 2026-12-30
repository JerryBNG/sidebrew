"""원화와 게임 캡처를 잉크별 인쇄판으로 나눈다.

originals/art, originals/captures 를 읽어 public/images/plate-*.webp, shot-*.webp, marks.webp 를 만든다.
한 파일 안에 판을 세로로 쌓고, 색은 style.css 에서 입힌다.
  plate: 바탕판(윤곽 안쪽), 빨강판, 먹판
  shot : 빨강판, 먹판
실행: python -m pip install pillow numpy scipy && python plates.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

root = Path(__file__).resolve().parent
art = root / "originals" / "art"
shots = root / "originals" / "captures"
out = root / "public" / "images"


def smooth(x, lo, hi):
    x = np.clip((x - lo) / (hi - lo), 0, 1)
    return x * x * (3 - 2 * x)


def save(name, plates, color=(0, 0, 0)):
    alpha = (np.vstack(plates) * 255).round().astype("uint8")
    alpha = alpha // 17 * 17  # 16단계면 가장자리가 충분히 매끈하고 용량이 준다
    img = np.zeros((*alpha.shape, 4), "uint8")
    img[..., :3] = color
    img[..., 3] = alpha
    Image.fromarray(img).save(out / f"{name}.webp", lossless=True, quality=90, method=6)


def separate(name, img, width, smallest=.004):
    img = img.convert("RGB")
    img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    r, g, b = np.moveaxis(np.asarray(img).astype(float) / 255, 2, 0)
    red = smooth((r - np.maximum(g, b)) / .82, .3, .62)
    key = smooth(1 - r, .3, .62)
    ink = np.maximum(red, key) > .4
    # 끊어진 윤곽선을 이어 붙이고 바깥 여백을 찾는다. 아래쪽은 막힌 것으로 본다.
    pad = 12
    wall = nd.binary_dilation(np.pad(ink, pad), iterations=max(2, width // 260))
    wall[-pad:] = True
    labels, _ = nd.label(~wall)
    body = nd.binary_erosion(labels != labels[0, 0], iterations=max(3, width // 210))[pad:-pad, pad:-pad]
    # 움직임 선처럼 떨어져 있는 작은 획은 바탕판에서 뺀다
    parts, count = nd.label(body)
    sizes = nd.sum(body, parts, range(1, count + 1))
    keep = 1 + np.flatnonzero(sizes > width * width * smallest)
    body = nd.gaussian_filter(np.isin(parts, keep).astype(float), 1)
    save(name, [body, red, key])
    print(name, img.size)


def marks(name, img):
    """도장과 교정 동그라미는 빨강판 하나로 찍는다."""
    r, g, b = np.moveaxis(np.asarray(img.convert("RGB")).astype(float) / 255, 2, 0)
    save(name, [smooth(1 - np.minimum(g, b), .12, .8)])


def screen(tone, angle, pitch):
    """0~1 농도를 망점으로 바꾼다."""
    h, w = tone.shape
    y, x = np.mgrid[:h, :w]
    a = np.deg2rad(angle)
    u = (x * np.cos(a) + y * np.sin(a)) * np.pi / pitch
    v = (-x * np.sin(a) + y * np.cos(a)) * np.pi / pitch
    cell = .5 + (np.cos(2 * u) + np.cos(2 * v)) / 4
    return smooth(tone - (1 - cell), -.13, .13)


def capture(path):
    img = Image.open(path).convert("RGB")
    w, h = img.size  # 비스듬히 찍힌 가장자리는 잘라 낸다
    img = img.crop((w * .03, h * .04, w * .97, h * .04 + w * .94 * 9 / 16)).resize((960, 540), Image.LANCZOS)
    rgb = np.asarray(img).astype(float) / 255
    lum = rgb @ [.3, .59, .11]
    lo, hi = np.percentile(lum, [3, 97])
    lum = np.clip((lum - lo) / (hi - lo), 0, 1)
    lum = np.clip(lum + (lum - nd.gaussian_filter(lum, 3)) * 1.4, 0, 1)
    # 원래 붉은 곳만 빨강판에 싣고, 그만큼 먹을 덜어 낸다
    spot = np.clip((rgb[..., 0] - rgb[..., 1:].max(2)) * 3 - .25, 0, 1)
    dark = np.clip(1.04 - lum * 1.12 - spot * .45, 0, 1)
    save("shot-" + path.stem, [screen(spot, 75, 5), screen(dark, 45, 5)])


def tiles():
    # 망점 농담. halftone은 위에서 아래로 짙어지고 tint는 고르다. 반복해서 쓴다.
    pitch, h = 14, 1400
    y, x = np.mgrid[:h, :pitch * 2]
    cell = .5 + (np.cos((x + y) * np.pi / pitch) + np.cos((x - y) * np.pi / pitch)) / 4
    ramp = .46 * np.linspace(0, 1, h)[:, None] ** 1.1
    save("halftone", [smooth(ramp - (1 - cell), -.05, .05) * np.clip((ramp - .03) / .03, 0, 1)])
    save("tint", [smooth(.2 - (1 - cell[:pitch * 2]), -.05, .05)])
    # 잉크가 덜 묻은 자리. 종이색이라 인쇄된 곳에서만 보인다.
    rng = np.random.default_rng(7)
    n = 640
    fine = nd.gaussian_filter(rng.standard_normal((n, n)), .75, mode="wrap")
    cloud = nd.gaussian_filter(rng.standard_normal((n, n)), 26, mode="wrap")
    fine, cloud = fine / fine.std(), cloud / cloud.std()
    save("specks", [smooth(fine + cloud * .28, 2.05, 2.7)], (255, 245, 228))


if __name__ == "__main__":
    separate("plate-bird", Image.open(art / "bird.webp"), 1706)
    separate("plate-team", Image.open(art / "team.webp"), 1816)
    marks("marks", Image.open(art / "proofs.webp"))
    prints = Image.open(art / "prints.webp")
    for name, box in {
        "pen": (425, 425, 835, 830), "type": (836, 425, 1254, 830),
        "cat": (0, 850, 418, 1254), "planet": (424, 850, 822, 1254), "gossip": (826, 850, 1254, 1222),
    }.items():
        separate("plate-" + name, prints.crop(box), 1000)
    games = Image.open(art / "games.webp")
    for i, name in enumerate(["column", "town", "mirror", "stars", "habit", "groove", "water", "slime", "candy"]):
        x, y = i % 3 * 418, i // 3 * 418
        separate("plate-" + name, games.crop((x, y, x + 418, y + 418)), 1000, .02 if name == "water" else .004)
    for path in sorted(shots.glob("*.jpg")):
        capture(path)
    tiles()
