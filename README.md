# 배준상 포트폴리오

인터랙티브 콘텐츠 기획·제작. 미디어파사드, 실감형 콘텐츠, 3D 공간을 기획하고 직접 만듭니다.

- 사이트: https://baejunsang.github.io/portfolio/
- 요약본: https://baejunsang.github.io/portfolio/pdf.html (A4 5쪽, PDF 파일 내려받기 가능)
- 연락: tkstka4242@gmail.com

## 구조

빌드 없는 정적 사이트입니다. 작품 내용은 전부 `projects.js` 한 파일에 있고, `main.js`가 목록(`index.html`), 상세(`project.html?id=…`), 요약본(`pdf.html`)을 그립니다.

작품을 고친 뒤 확인:

```
node check.js && node test.js
```

`check.js`는 필수 항목과 이미지·영상 파일이 실제로 있는지를, `test.js`는 큐 번호·기간 표기·이전/다음 작품 같은 계산 함수를 검사합니다.

내용을 고쳤다면 내려받기용 PDF(`assets/baejunsang-portfolio.pdf`)도 다시 만듭니다. Chrome으로 `pdf.html`을 그대로 인쇄하며, 다시 만들지 않으면 `check.js`가 알려 줍니다.

```
node make-pdf.js
```

`assets/fonts`의 Martian Mono(SIL Open Font License 1.1)는 사이트에서 쓰는 굵기·폭 다섯 가지만 고정 글꼴로 뽑아 라틴 문자로 줄인 파일입니다(각 6KB). 가변 글꼴은 PDF에 Type3로 들어가 뷰어에 따라 흐리게 보이고, Google Fonts는 외부 CSS를 한 번 더 기다리게 하기 때문입니다.
