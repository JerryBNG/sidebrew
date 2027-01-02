"""첫 화면 public/index.html(배너 타일)을 classic.html에서 만든다. classic.html의 원고를 고친 뒤 다시 실행한다.
이전 첫 화면의 지면은 숨긴 채로 함께 싣는다. 소개 기사가 거기에서 글을 읽어 온다."""
from pathlib import Path
site = Path(__file__).resolve().parent / "public"
page = (site / "classic.html").read_text(encoding="utf8")
def swap(old, new):
    global page
    assert page.count(old) == 1, old
    page = page.replace(old, new)
swap('<meta name="robots" content="noindex">\n', '')
swap('<link rel="stylesheet" href="story.css">', '<link rel="stylesheet" href="story.css">\n<link rel="stylesheet" href="banner.css">')
swap("<main>", '<main>\n<div id="wall"></div>\n<div class="source" hidden>')
# 4면 끝의 후원 광고는 숨기지 않고 배너 아래에 그대로 표시한다.
swap('<aside class="sb-appeal"', '</div>\n<aside class="sb-appeal"')
swap('<script src="press.js"></script>', '<script src="press.js"></script>\n<script src="banner.js"></script>')
(site / "index.html").write_text(page, encoding="utf8")
