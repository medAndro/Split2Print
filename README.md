# Split2Print

**Split2Print는 큰 이미지나 PDF를 여러 장으로 나눠 인쇄하는 무료 웹앱입니다.** 가정용 프린터로 출력한 종이를 이어 붙여 포스터, 게시판 자료, 안내문을 만들 수 있습니다. 파일은 브라우저에서 처리하며 서버에 업로드하지 않습니다.

[사용하러 가기](https://split2print.com/) · [사용 가이드](https://split2print.com/ko/guide/) · [English guide](https://split2print.com/en/guide/) · [서비스 소개](https://split2print.com/ko/about/)

| A4 네 장으로 나눈 출력 미리보기 | 출력물을 이어 붙이는 예시 |
| --- | --- |
| ![고양이 사진을 가로 A4 네 장으로 나눈 실제 출력 미리보기](src/assets/guide/print-preview-ko.png) | ![프린터 옆에서 네 번째 종이를 맞추는 포스터 조립 예시](src/assets/guide/assembled-poster-ko.webp) |

## 사용 방법

1. 용지 크기와 방향을 고르고 위아래 장수(행)와 좌우 장수(열)를 정합니다.
2. 이미지나 PDF를 추가한 뒤 레이어의 위치와 크기를 조정합니다.
3. 출력 미리보기에서 페이지 배치와 프린터 여백을 확인합니다.
4. PDF로 저장하거나 인쇄합니다. 인쇄 창에서 같은 용지 크기와 방향을 고르고, 배율을 **실제 크기 또는 100%**로 맞춘 뒤 출력물을 이어 붙입니다.

**지원 용지** · A3, A4, A5, ISO B4·B5, Letter, Legal

**지원 언어** · 한국어, 영어, 일본어, 중국어 간체, 스페인어, 포르투갈어, 독일어, 프랑스어, 러시아어, 이탈리아어, 인도네시아어, 네덜란드어, 폴란드어, 튀르키예어

유치원에서 큰 포스터를 출력하려고 만들었습니다. 유치원, 어린이집, 학교, 관공서, 회사 등 어디서나 무료로 사용할 수 있습니다.

[개인정보처리방침](https://split2print.com/ko/privacy/) · [공지사항](https://split2print.com/ko/notices/) · [오픈소스 라이선스 및 사진 출처](https://split2print.com/ko/licenses.html)

## 로컬 실행

```bash
npm ci
npm start
```

[http://127.0.0.1:4173](http://127.0.0.1:4173)에서 열립니다. 정적 빌드는 `npm run build`로 `dist/`에 생성합니다.

## 폴더 구조

| 폴더 | 역할 |
| --- | --- |
| `src/pages/` | 편집기, 정보 페이지, 라이선스 HTML 템플릿 |
| `src/editor/` | 파일 가져오기, 레이어 편집, 용지 배치 계산, PDF 저장과 인쇄 |
| `src/i18n/` | 지원 언어, 편집기 번역, 가이드 및 정보 페이지의 본문 |
| `src/styles/` | 편집기와 페이지에서 사용하는 CSS |
| `src/assets/` | 로고, 사용 가이드의 이미지와 GIF, 언어별 공유 카드 |
| `scripts/` | 정적 빌드, 로컬 서버, 소스 파일과 공개 경로를 연결하는 설정 |
| `third-party/` | 외부 구성요소의 라이선스 고지와 글꼴 소스 |
| `dist/` | 빌드가 생성하는 배포 파일 |

페이지 경로는 [`scripts/site-pages.mjs`](scripts/site-pages.mjs), 정적 파일 경로는 [`scripts/site-assets.mjs`](scripts/site-assets.mjs)에서 관리합니다. 로컬 서버와 배포 빌드가 이 설정을 함께 사용합니다.

공유 카드 벡터 원본은 `src/assets/share/home.svg`에 있습니다. `node scripts/share-card.mjs ko home-ko.svg`처럼 언어별 SVG를 만든 뒤 1200 × 630 PNG로 내보내 `src/assets/share/`에 넣습니다.
