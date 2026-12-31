"""배너 타일 버전 public/banner.html을 index.html에서 만든다. index.html의 원고를 고친 뒤 다시 실행한다.
지금 홈의 지면은 숨긴 채로 함께 싣는다. 소개 기사가 거기에서 글을 읽어 온다."""
from pathlib import Path
site = Path(__file__).resolve().parent / "public"
page = (site / "index.html").read_text(encoding="utf8")
def swap(old, new):
    global page
    assert page.count(old) == 1, old
    page = page.replace(old, new)
swap('<link rel="stylesheet" href="story.css">', '<link rel="stylesheet" href="story.css">\n<link rel="stylesheet" href="banner.css">')
swap("<main>", '<main>\n<div id="wall"></div>\n<div class="source" hidden>')
swap("</main>", "</div>\n</main>")
swap('<script src="press.js"></script>', '<script src="press.js"></script>\n<script src="banner.js"></script>')
(site / "banner.html").write_text(page, encoding="utf8")
