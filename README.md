# 배준상 포트폴리오

인터랙티브 콘텐츠 디자이너 배준상의 채용용 포트폴리오입니다. 첫 화면은 작업 영상이 화면 가득 차례로 도는 쇼릴(이름·소개 포함)이고, 스크롤하면 작업 8개의 큰 카드, 소개, 연락이 이어집니다. 카드를 누르면 작업 상세가 열립니다.

- 사이트: https://baejunsang.github.io/portfolio/
- 연락: tkstka4242@gmail.com

## 조작

- 작업 카드에 마우스를 올리면 영상이 있는 작업은 영상이, 없는 작업은 제작 기록 그림이 차례로 나옵니다.
- 대표작 셋(혼재 · 공항으로 간 학생회 · SKWT 2026)이 앞에 크게 나옵니다. 대표작은 `works.js`의 앞 세 작업이라 순서를 바꾸면 바뀝니다.
- 작업 상세: 왼쪽 목차가 지금 읽는 곳을 표시합니다. Esc는 작업 목록(보던 카드로), ←→는 이전·다음 작업.
- 기기에서 '동작 줄이기'를 켜 두었으면 작업 상세의 영상 자동 재생만 꺼지고, "움직임 켜기"로 다시 켭니다.

## 구조

빌드 없는 정적 사이트입니다.

| 파일 | 하는 일 |
| --- | --- |
| `works.js` | 내용 전부. 작업 8개(한 줄 소개, 개요, 문제·과정·결과, 숫자, 단계별 제작 기록)와 소개 글. 고칠 곳은 이 파일뿐입니다 |
| `site.js` | 홈(`index.html`)과 작업 화면(`work.html?id=…`)을 그립니다 |
| `site.css` | 디자인 |
| `project.html`, `pdf.html` | 예전 주소로 들어온 방문자를 새 주소로 넘깁니다 |
| `check.js`, `test.js` | `works.js` 검사와 그 검사의 테스트 |
| `make-font.py` | 본문 글꼴(Pretendard에서 쓰는 글자만 뽑은 `assets/fonts/site-sans.woff2`)을 다시 만듭니다 |

글꼴은 `site-sans.woff2` 하나이고, 거기 없는 글자만 Pretendard CDN에서 채웁니다.

## 내용을 고칠 때

1. `works.js`를 고칩니다. 숫자(`numbers`)에는 자료에 있는 값만 씁니다.
2. `node check.js && node test.js` 가 "OK: 작품 8개"와 "test OK"를 내는지 봅니다.
3. 새 글자가 생겼다고 나오면 `python make-font.py` 를 돌립니다(필요: `pip install fonttools brotli`).
4. `main`에 올리면 GitHub Pages가 배포합니다.

로컬에서 보려면 폴더에서 `python -m http.server 8000` 을 띄우고 http://127.0.0.1:8000/ 을 엽니다.
