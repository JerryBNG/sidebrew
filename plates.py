"""원화와 게임 캡처를 잉크별 인쇄판으로 나눈다.

originals/art, originals/captures, originals/photos 를 읽어 public/images/plate-*.webp, shot-*.webp, photo-*.webp, marks.webp 를 만든다.
한 파일 안에 판을 세로로 쌓고, 색은 style.css 에서 입힌다.
  plate: 바탕판(윤곽 안쪽), 빨강판, 먹판
  shot, photo : 빨강판, 먹판
실행: python -m pip install pillow numpy scipy && python plates.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

root = Path(__file__).resolve().parent
art = root / "originals" / "art"
shots = root / "originals" / "captures"
out = root / "public" / "images"
SHEET = (243, 237, 223)  # style.css의 --sheet와 같은 색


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
    # 넓은 잉크 면도 고르지 않게 묻는다
    rng = np.random.default_rng(width)
    ink = .95 + .035 * noise(rng, key.shape, 1.2) + .035 * noise(rng, key.shape, 22)
    save(name, [body, red * np.clip(ink, .7, 1), key * np.clip(ink, .7, 1)])
    print(name, img.size)


def marks(name, img):
    """도장과 교정 동그라미는 빨강판 하나로 찍는다."""
    r, g, b = np.moveaxis(np.asarray(img.convert("RGB")).astype(float) / 255, 2, 0)
    save(name, [smooth(1 - np.minimum(g, b), .12, .8)])


def noise(rng, shape, sigma):
    n = nd.gaussian_filter(rng.standard_normal(shape), sigma, mode="wrap")
    return n / n.std()


def screen(tone, angle, pitch, rough=1, seed=3):
    """0~1 농도를 망점으로 바꾼다. 점마다 크기와 자리가 조금씩 다르고, 가장자리가 번지고, 잉크가 고르지 않다."""
    rng = np.random.default_rng(seed)
    h, w = tone.shape
    y, x = np.mgrid[:h, :w].astype(float)
    # 종이가 밀리면서 생기는 흔들림
    x += noise(rng, (h, w), pitch * 1.1) * pitch * .055 * rough + noise(rng, (h, w), pitch * 9) * pitch * .16 * rough
    y += noise(rng, (h, w), pitch * 1.1) * pitch * .055 * rough + noise(rng, (h, w), pitch * 9) * pitch * .16 * rough
    a = np.deg2rad(angle)
    u = (x * np.cos(a) + y * np.sin(a)) * np.pi / pitch
    v = (-x * np.sin(a) + y * np.cos(a)) * np.pi / pitch
    cell = .5 + (np.cos(2 * u) + np.cos(2 * v)) / 4
    # 점 크기 편차, 넓은 얼룩, 종이결을 따라 번진 가장자리
    tone = tone * (1 + rough * (.13 * noise(rng, (h, w), pitch * .7) + .1 * noise(rng, (h, w), pitch * 7)))
    edge = rough * (.085 * noise(rng, (h, w), .8) + .06 * noise(rng, (h, w), 1.8))
    dots = smooth(tone - (1 - cell) + edge * (tone > .01), -.1, .1)
    # 점 안쪽의 잉크 농담과 빠진 자국
    ink = .86 + rough * (.09 * noise(rng, (h, w), 1.1) + .07 * noise(rng, (h, w), pitch * 4))
    holes = smooth(noise(rng, (h, w), 1), 2.1, 2.7) * min(rough, 1)
    return np.clip(dots * np.clip(ink, .45, 1) * (1 - holes), 0, 1)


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
    save("shot-" + path.stem, [screen(spot, 75, 5, .7, 4), screen(dark, 45, 5, .7, 5)])


def photo(path):
    """소개 기사에 크게 싣는 게임 화면. 글자가 읽히도록 망을 더 곱게 친다."""
    img = Image.open(path).convert("RGB")
    w, h = img.size
    if w < 1000:  # 비스듬히 찍힌 가장자리는 잘라 낸다
        img = img.crop((w * .025, h * .035, w * .975, h * .945))
    img.save(out / f"color-{path.stem}.webp", quality=80, method=6)  # 누르면 보여 줄 원래 색
    img = img.resize((1200, round(img.height * 1200 / img.width)), Image.LANCZOS)
    rgb = np.asarray(img).astype(float) / 255
    lum = rgb @ [.3, .59, .11]
    lo, hi = np.percentile(lum, [2, 98])
    lum = np.clip((lum - lo) / (hi - lo), 0, 1)
    lum = np.clip(lum + (lum - nd.gaussian_filter(lum, 3)) * 1.7, 0, 1)
    spot = np.clip((rgb[..., 0] - rgb[..., 1:].max(2)) * 3 - .25, 0, 1)
    dark = np.clip(1.02 - lum * 1.14 - spot * .45, 0, 1)
    save("photo-" + path.stem, [screen(spot, 75, 4, .55, 4), screen(dark, 45, 4, .55, 5)])


def photo_styles():
    rules = ["/* plates.py가 만든다. 직접 고치지 않는다. */"]
    for path in sorted(out.glob("photo-*.webp")):
        w, h = Image.open(path).size
        rules.append(f".{path.stem}{{--shot:url(images/{path.name});--color:url(images/{path.name.replace('photo-', 'color-')});--ratio:{w}/{h // 2}}}")
    (root / "public" / "photos.css").write_text("\n".join(rules) + "\n", encoding="utf8")


def tiles():
    # 삽화 뒤에 까는 망점. 반복하지 않도록 면마다 한 장씩 뜬다.
    def field(name, w, h, top, bottom, seed):
        rng = np.random.default_rng(seed)
        ramp = top + (bottom - top) * np.linspace(0, 1, h)[:, None] ** 1.2 * np.ones((1, w))
        ramp *= 1 + .1 * noise(rng, (h, w), 120)
        save(name, [screen(np.clip(ramp, 0, 1), 41, 11, 1.15, seed)])
    field("field-wide", 2400, 1300, -.02, .44, 11)
    field("field-cover", 1200, 1120, -.02, .44, 12)
    field("field-flat", 1200, 1120, .16, .27, 13)
    # 잉크가 덜 묻은 자리. 종이색이라 인쇄된 곳에서만 보인다.
    rng = np.random.default_rng(7)
    n = 640
    fine, cloud = noise(rng, (n, n), .75), noise(rng, (n, n), 26)
    save("specks", [smooth(fine + cloud * .28, 2.05, 2.7)], SHEET)
    # 종이결. 어두운 알갱이와 섬유, 밝은 섬유를 투명도로 담아 어떤 종이색 위에도 얹는다.
    n = 900
    dark = .026 * np.clip(noise(rng, (n, n), .7), 0, 3) + .013 * np.clip(noise(rng, (n, n), 2.2) + .4, 0, 3)
    dark += .01 * np.clip(noise(rng, (n, n), 34), 0, 3)
    fibre, light = Image.new("L", (n, n)), Image.new("L", (n, n))
    for img, count, tones in (fibre, 300, (14, 42)), (light, 340, (24, 66)):
        pen = ImageDraw.Draw(img)
        for _ in range(count):
            x, y = rng.uniform(0, n, 2)
            t, bend = rng.uniform(0, np.pi), rng.normal(0, .09)
            pts = []
            for _ in range(int(rng.integers(3, 10))):
                pts.append((x, y)); x += 3 * np.cos(t); y += 3 * np.sin(t); t += bend
            for dx in (-n, 0, n):
                for dy in (-n, 0, n):
                    pen.line([(a + dx, b + dy) for a, b in pts], fill=int(rng.integers(*tones)), width=1)
    dark += np.asarray(fibre) / 255 * .8
    flecks = noise(rng, (n, n), .9)
    dark += .3 * smooth(flecks, 4.1, 4.6)
    light = nd.gaussian_filter(np.asarray(light) / 255., .6) * .9
    rgba = np.zeros((n, n, 4), "uint8")
    pale = light > dark
    rgba[..., :3] = np.where(pale[..., None], (255, 252, 244), (84, 66, 44))
    rgba[..., 3] = (np.clip(np.maximum(dark, light), 0, .5) * 255 / 5).round() * 5
    Image.fromarray(rgba).save(out / "paper.webp", lossless=True, method=6)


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
    for path in sorted((root / "originals" / "photos").glob("*.jpg")):
        photo(path)
    photo_styles()
    tiles()
