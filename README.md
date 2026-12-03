# 배준상 포트폴리오

인터랙티브 콘텐츠 디자이너 배준상의 채용용 포트폴리오입니다. 게임 화면처럼 만든 사이트로, 작업 8개가 스테이지 8개입니다.

- 사이트: https://baejunsang.github.io/portfolio/
- 연락: tkstka4242@gmail.com

## 조작

- 첫 화면(프로필): 스크롤하거나 ENTER를 누르면 스테이지 선택으로 내려갑니다.
- 스테이지 선택: ↑↓ 또는 숫자 1–8로 고르고 ENTER로 엽니다. 마우스를 올려도 고를 수 있습니다.
- 작업 화면: ESC로 스테이지 선택으로 돌아가고 ←→로 이전·다음 작업으로 넘어갑니다.
- 위쪽 "소리 켜기"를 누르면 효과음이 납니다(기본은 꺼짐).
- 기기에서 '동작 줄이기'를 켜 두었으면 움직임 없이 보이고, "움직임 켜기"를 누르면 보입니다.

## 구조

빌드 없는 정적 사이트입니다.

| 파일 | 하는 일 |
| --- | --- |
| `works.js` | 내용 전부. 작업 8개(한 줄 소개, 개요, 문제·과정·결과, 숫자, 단계별 제작 기록)와 소개 글. 고칠 곳은 이 파일뿐입니다 |
| `site.js` | 홈(`index.html`)과 작업 화면(`work.html?id=…`)을 그리고, 배경을 three.js로 그립니다 |
| `site.css` | 디자인 |
| `project.html`, `pdf.html` | 예전 주소로 들어온 방문자를 새 주소로 넘깁니다 |
| `check.js`, `test.js` | `works.js` 검사와 그 검사의 테스트 |
| `make-font.py` | 본문 글꼴(Pretendard에서 쓰는 글자만 뽑은 `assets/fonts/site-sans.woff2`)을 다시 만듭니다 |

제목 글꼴(Black Han Sans)과 HUD 글꼴(Chakra Petch)은 Google Fonts에서, three.js는 jsDelivr에서 불러옵니다.

## 내용을 고칠 때

1. `works.js`를 고칩니다. 숫자(`numbers`)에는 자료에 있는 값만 씁니다.
2. `node check.js && node test.js` 가 "OK: 작품 8개"와 "test OK"를 내는지 봅니다.
3. 새 글자가 생겼다고 나오면 `python make-font.py` 를 돌립니다(필요: `pip install fonttools brotli`).
4. `main`에 올리면 GitHub Pages가 배포합니다.

로컬에서 보려면 폴더에서 `python -m http.server 8000` 을 띄우고 http://127.0.0.1:8000/ 을 엽니다.
