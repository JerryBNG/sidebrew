# Sidebrew

## 저작권

© 2026 Sidebrew. All rights reserved.

이 저장소는 사이드브루 홈페이지를 게시하기 위해 공개합니다. 사이드브루가 권리를 보유한 코드, 글, 디자인 및 이미지에 대해 별도의 오픈소스 라이선스나 자유 이용 허락을 부여하지 않습니다.

## 홈페이지

public 폴더가 완성된 정적 홈페이지다. 이 폴더의 내용만 웹 루트에 올린다. 로컬에서 확인하려면 압축을 풀고 최상위 폴더에서 npm run dev를 실행한 뒤 http://127.0.0.1:4173/ 을 연다. Node 이외에 설치할 패키지는 없다.

main에 public 폴더의 변경이 올라가면 .github/workflows/pages.yml이 GitHub Pages로 자동 배포한다. 저장소 Settings의 Pages에서 Source를 GitHub Actions로 골라 두어야 작동한다.

### 공통 후원 창

후원 창의 문구, 번역, 모양과 버튼 동작은 `public/widgets/support.js`에서 관리한다. 다른 사이트에서도 아래 링크와 스크립트를 사용하면 새 버전이 배포되고 캐시가 갱신될 때 함께 바뀐다. 배너 모양은 각 사이트에서 관리한다.

```html
<a data-sidebrew-support aria-haspopup="dialog" href="https://buymeacoffee.com/sidebrew" target="_blank" rel="noopener noreferrer">제작자에게 커피 사주기</a>
<script async src="https://sidebrew.kr/widgets/support.js"></script>
```

스크립트는 페이지당 한 번만 본문 끝에 넣는다. 클릭 시 가장 가까운 lang 속성을 읽는다. 한국어, 영어, 중국어 간체·번체, 일본어, 러시아어, 태국어, 포르투갈어(pt-BR 포함)를 지원한다. 스크립트를 불러오지 못하거나 새 탭으로 직접 열면 원래 링크를 사용하므로 후원 주소를 변경할 때는 각 사이트의 링크도 확인한다.

### 연속 지면

첫 화면(public/index.html)은 작업 10개를 배너 타일로 늘어놓는다. 배너를 누르면 그 줄 바로 아래에 작업 정보가 펼쳐지고, 거기에서 소개 기사로 이어진다. 배너 문구와 펼친 요약은 public/banner.js, 모양은 public/banner.css에서 고친다. index.html은 build.py가 classic.html에서 만드는 파일이므로 직접 고치지 않는다.

이전 첫 화면은 public/classic.html에 남아 있다. 소개 기사의 원고도 이 파일에서 읽는다.

이전 첫 화면의 1면 헤드라인은 틈새 놀이 좌판 기사다. 아래 서브 기사에서 게임을 고르면 좌판 기사 안의 해당 소개(#/stall/게임id)로 간다. 게임마다 따로 기사 페이지를 만들지는 않는다. 전체 작업 목차는 제호 옆 도장이나 맨 아래에서 연다. 전체 목차와 지면의 기사는 모두 작업 소개 기사로 이어진다. 2면의 취향리그 가상 출전팀, 3면의 일기장 광고와 4면의 게임 예시는 지면을 위해 작성한 원고다. 출고 전 원고는 public/classic.html에서 고치고 python build.py 를 실행한다. 기사 id는 content.js의 작업 id와 일치해야 한다.

- 삽화와 표지 사진은 리소그래프처럼 잉크별 판으로 나누어 겹쳐 찍는다. 원화는 originals/art, 게임 화면은 originals/photos에 있고, plates.py가 plate-*.webp(바탕, 빨강, 먹)와 표지 사진 view-stall.webp(빨강, 먹)를 public/images에 만든다. 색은 이미지가 아니라 public/style.css 맨 위의 잉크 변수에서 정한다.
- 잉크는 먹과 빨강 두 가지만 쓴다. 중간 톤은 field-*.webp 망점으로 낸다. 종이색은 --sheet 값이고, 종이결은 투명한 paper.webp를 화면 전체에 얹은 것이라 종이색만 바꿔도 된다. 단, 종이색을 바꾸면 plates.py의 SHEET 값도 맞추고 다시 실행한다. 빨강을 다른 색으로 바꾸려면 style.css의 --red 값만 고치면 된다.
- 제호 아래 날짜는 방문한 날의 날짜를 표시한다.
- 이전 첫 화면의 1면 게임과 4면의 뽑기는 같은 목록을 쓴다. 한 바퀴 다 뽑으면 다시 섞는다.
- 웹용 글꼴을 갱신한 뒤 단일 파일도 필요하면 python standalone.py 를 실행한다. 생성된 sidebrew-stall.html(이전 첫 화면은 python standalone.py classic 으로 만드는 sidebrew-classic.html)은 외부 글꼴 요청 없이 작동한다. 외부 게임을 실행할 때는 인터넷 연결이 필요하다.

### 다음 호 편집

- 4면 하단 독자 후원 광고의 글과 링크는 public/classic.html의 sb-appeal에서, 모양은 public/coffee.css에서 고친다. python build.py를 실행하면 배너 첫 화면 맨 아래에도 한 번 표시된다.

- 작업을 고르면 결과물로 바로 나가지 않고 소개 기사(#/작업id)가 먼저 열린다. 결과물로 가는 길은 기사 끝과 작업 정보란의 바로가기 두 곳이다. 지면은 public/story.js와 public/story.css에서 고친다.
- 작업 정보는 public/content.js의 facts에 쓴다. 빈칸은 화면에 나오지 않는다. link를 채우면 바로가기 두 개가 함께 생긴다.
- 정보란은 소개 기사 옆 단에 상자 없이 작은 기사로 짜고, 그 아래에 다른 작업 두 편을 짧은 소식으로 싣는다.
- 좌판과 미니게임 소개글과 사진 설명은 content.js의 gameStories에 있다. 게임 화면은 originals/photos에 id-번호.jpg로 두고 plates.py를 실행하면 원래 색 그대로 photo-*.webp가 만들어진다. 크기가 1180x757이 아니면 size에 적는다.
- public/content.js의 projects에 공개할 작업만 넣는다. 소개와 선택적인 링크를 수정할 수 있다.
- public/app.js의 stories에 서브 기사 제목을, blurbs에 게임별 한 줄 소개를 쓴다. 게임을 추가할 때는 content.js의 games와 gameStories에 주소, 소개글, 사진 설명을 쓰고, originals/photos에 화면을, plates.py 목록에 원화를 추가한 뒤 python -m pip install pillow numpy scipy 와 python plates.py 를 실행한다. 마지막으로 style.css에 같은 이름의 클래스를 추가한다.
- 글자를 바꾼 뒤 처음 쓰는 한글이 있으면 웹폰트도 갱신한다. Python 3 환경에서 python -m pip install fonttools brotli 를 한 번 실행한 다음 python refresh.py 를 실행한다. 새 글자까지 포함되어 다른 기기에서도 같은 모양으로 보인다.
- 판형과 색은 public/style.css, 표제 조판과 모션에 쓰는 모양은 public/type.css에서 조정한다. 두 파일이 겹치면 type.css가 우선한다.
- 표제는 public/press.js가 자동으로 줄을 나누고 단 폭에 꽉 채운다. 덩어리 높이는 type.css의 --h 값이다. 붙여 두고 싶은 낱말은 &nbsp;로 잇는다.
- 인쇄 모션(외곽선이 제자리에서 그려진 뒤 잉크가 찍혀 나오는 표제, 첫 장 찍기, 잉크 롤러로 기사 펴기, 스크롤할 때 찍히는 삽화, 뽑기)도 press.js에 있다. 기기에서 동작 줄이기를 켜면 모두 꺼진다.
- 제호는 Bodoni Moda Italic 900, 표제와 광고는 Gasoek One, 읽는 본문과 작은 기사 제목은 Noto Serif KR, 소개 기사 제목과 꼬리표와 정보와 버튼은 Noto Sans KR이다. 독자 후원 광고 표제와 버튼에는 Black Han Sans를 쓴다.
- originals에는 Google Fonts의 원본 TTF가 들어 있다. 각 글꼴은 SIL OFL 1.1을 따르며 웹용 WOFF2와 라이선스는 public/fonts에 있다. 화살표와 닫기 아이콘은 Phosphor Icons이며 라이선스는 public/images에 있다.
