# Split2Print

이미지와 PDF를 여러 장의 A4로 나눠 인쇄하거나 PDF로 저장하는 무료 웹앱입니다. 파일은 브라우저에서 처리합니다.

[웹앱 열기](https://split2print.com) · [서드파티 라이선스](https://split2print.com/licenses.html)

## 로컬 실행

```bash
npm ci
npm start
```

[http://127.0.0.1:4173](http://127.0.0.1:4173)에서 열립니다. 정적 빌드는 `npm run build`로 `dist/`에 생성합니다.

## 폴더 구조

| 폴더 | 역할 |
| --- | --- |
| `src/pages/` | 편집기와 라이선스 HTML. 정보, 개인정보처리방침, 공지, 옵션 같은 새 페이지도 여기에 둡니다. |
| `src/editor/` | 파일 가져오기, 레이어 편집, 용지 배치 계산, PDF 저장과 인쇄 |
| `src/styles/` | 편집기와 페이지에서 사용하는 CSS |
| `src/assets/` | 로고와 파비콘 등 이미지 원본 |
| `scripts/` | 정적 빌드, 로컬 서버, 소스 파일과 공개 경로를 연결하는 설정 |
| `third-party/` | 외부 구성요소의 라이선스 고지와 글꼴 소스 |
| `dist/` | 빌드가 생성하는 배포 파일 |

페이지 경로는 [`scripts/site-pages.mjs`](scripts/site-pages.mjs), 정적 파일 경로는 [`scripts/site-assets.mjs`](scripts/site-assets.mjs)에서 관리합니다. 로컬 서버와 배포 빌드가 이 설정을 함께 사용합니다.

지원 언어와 경로는 `src/i18n/locales.js`에 있습니다. 번역은 같은 폴더의 `messages.js`와 `extra-messages.js`에서 관리합니다.

공유 카드 벡터 원본은 `src/assets/share/home.svg`에 있습니다. `node scripts/share-card.mjs ko home-ko.svg`처럼 언어별 SVG를 만든 뒤 1200 × 630 PNG로 내보내 `src/assets/share/`에 넣습니다.
