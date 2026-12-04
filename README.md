# 배준상 포트폴리오

인터랙티브 콘텐츠 디자이너 배준상의 채용용 포트폴리오입니다. 게임 공식 사이트처럼 한 화면씩 넘기는 사이트입니다(메인 · 소개 · 작업 · 연락).

- 사이트: https://baejunsang.github.io/portfolio/
- 연락: tkstka4242@gmail.com

## 조작

- 메인: 대화창을 누르거나 Space·Enter로 소개가 한 줄씩 넘어가고, 마지막에 작업·소개·메일 중 하나를 고릅니다.
- 홈: 넓은 화면에서는 휠 한 번에 한 화면씩 넘어갑니다.
- 작업 화면: 왼쪽 썸네일에 마우스를 올리거나 ↑↓, 숫자 1–8로 고르고 ENTER로 엽니다.
- 작업 상세: ESC로 작업 목록으로 돌아가고 ←→로 이전·다음 작업으로 넘어갑니다.
- 위쪽 막대 셋 단추를 누르면 효과음이 납니다(기본은 꺼짐).
- 기기에서 '동작 줄이기'를 켜 두었으면 글자가 찍히는 움직임 없이 한 번에 보입니다(누르는 조작은 그대로). "움직임 켜기"를 누르면 움직임이 보입니다.

## 구조

빌드 없는 정적 사이트입니다.

| 파일 | 하는 일 |
| --- | --- |
| `works.js` | 내용 전부. 작업 8개(한 줄 소개, 개요, 문제·과정·결과, 숫자, 단계별 제작 기록)와 소개 글, 첫 화면 대화창의 말과 줄마다 바뀌는 배경 그림(`ME.talk`). 고칠 곳은 이 파일뿐입니다 |
| `site.js` | 홈(`index.html`)과 작업 화면(`work.html?id=…`)을 그립니다 |
| `site.css` | 디자인 |
| `project.html`, `pdf.html` | 예전 주소로 들어온 방문자를 새 주소로 넘깁니다 |
| `check.js`, `test.js` | `works.js` 검사와 그 검사의 테스트 |
| `make-font.py` | 본문 글꼴(Pretendard에서 쓰는 글자만 뽑은 `assets/fonts/site-sans.woff2`)을 다시 만듭니다 |

제목 글꼴(Noto Serif KR)은 Google Fonts에서 불러옵니다.

## 내용을 고칠 때

1. `works.js`를 고칩니다. 숫자(`numbers`)에는 자료에 있는 값만 씁니다.
2. `node check.js && node test.js` 가 "OK: 작품 8개"와 "test OK"를 내는지 봅니다.
3. 새 글자가 생겼다고 나오면 `python make-font.py` 를 돌립니다(필요: `pip install fonttools brotli`).
4. `main`에 올리면 GitHub Pages가 배포합니다.

로컬에서 보려면 폴더에서 `python -m http.server 8000` 을 띄우고 http://127.0.0.1:8000/ 을 엽니다.
