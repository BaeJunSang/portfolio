# 배준상 포트폴리오

인터랙티브 콘텐츠 기획·제작. 미디어파사드, 실감형 콘텐츠, 3D 공간을 기획하고 직접 만듭니다.

- 사이트: https://baejunsang.github.io/portfolio/
- 한 장 요약(PDF로 저장 가능): https://baejunsang.github.io/portfolio/pdf.html
- 연락: tkstka4242@gmail.com

## 구조

빌드 없는 정적 사이트입니다. 작품 내용은 전부 `projects.js` 한 파일에 있고, `main.js`가 목록(`index.html`), 상세(`project.html?id=…`), 요약본(`pdf.html`)을 그립니다.

작품을 고친 뒤 확인:

```
node check.js && node test.js
```

`check.js`는 필수 항목과 이미지·영상 파일이 실제로 있는지를, `test.js`는 큐 번호·기간 표기·이전/다음 작품 같은 계산 함수를 검사합니다.
