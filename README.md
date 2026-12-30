# Sidebrew

## 저작권

© 2026 Sidebrew. All rights reserved.

이 저장소는 사이드브루 홈페이지를 게시하기 위해 공개합니다. 사이드브루가 권리를 보유한 코드, 글, 디자인 및 이미지에 대해 별도의 오픈소스 라이선스나 자유 이용 허락을 부여하지 않습니다.

## 홈페이지

public 폴더가 완성된 정적 홈페이지다. 이 폴더의 내용만 웹 루트에 올린다. 로컬에서 확인하려면 압축을 풀고 최상위 폴더에서 npm run dev를 실행한 뒤 http://127.0.0.1:4173/ 을 연다. Node 이외에 설치할 패키지는 없다.

### 연속 지면

1면의 좌판 한 바퀴에서 게임을 고르면 톱기사가 바뀐다. 전체 작업 목차는 제호 옆 도장이나 맨 아래에서 연다. 전체 목차는 짧은 프로젝트 소개와 놀이 목록을 보여 준다. 2면의 취향리그 가상 출전팀, 3면의 일기장 광고와 4면의 게임 예시는 지면을 위해 작성한 원고다. 출고 전 원고는 public/index.html에서 고친다. 기사 id는 content.js의 작업 id와 일치해야 한다.

- public/images/games.webp에는 게임 삽화 아홉 개가 있다. 비둘기 그림은 표지와 공유한다. public/images/prints.webp는 아래 기사 삽화용이다.
- public/images/team.webp와 bird.webp는 각각 취향리그와 표지 삽화다.
- 현재 1면의 게임과 4면의 뽑기는 같은 목록을 쓴다. 한 바퀴 다 뽑으면 다시 섞는다.
- 웹용 글꼴을 갱신한 뒤 단일 파일도 필요하면 python standalone.py 를 실행한다. 생성된 sidebrew-stall.html은 외부 글꼴 요청 없이 작동한다. 외부 게임을 실행할 때는 인터넷 연결이 필요하다.

### 다음 호 편집

- public/content.js의 projects에 공개할 작업만 넣는다. 소개와 선택적인 링크를 수정할 수 있다.
- public/app.js의 blurbs에 게임별 한 줄 소개와 삽화의 열, 행 번호를 지정한다. stories에는 기사 제목과 줄바꿈, 강조할 낱말, 짧은 소개를 넣는다. 현재 첫 기사는 비둘기 삽화를 사용한다. 새 기사를 추가할 때는 games에 주소와 설명을 쓰고 images에 같은 키의 jpg를 둔다.
- 글자를 바꾼 뒤 처음 쓰는 한글이 있으면 웹폰트도 갱신한다. Python 3 환경에서 python -m pip install fonttools brotli 를 한 번 실행한 다음 python refresh.py 를 실행한다. 새 글자까지 포함되어 다른 기기에서도 같은 모양으로 보인다.
- 활자와 판형은 public/style.css에서 조정한다. 제호는 Bodoni Moda Italic 900, 표제와 목차는 Noto Serif KR 900, 본문은 같은 서체 650, 도장과 대화상자 제목은 Black Han Sans다.
- originals에는 Google Fonts의 원본 TTF가 들어 있다. 각 글꼴은 SIL OFL 1.1을 따르며 웹용 WOFF2와 라이선스는 public/fonts에 있다. 화살표와 닫기 아이콘은 Phosphor Icons이며 라이선스는 public/images에 있다.
