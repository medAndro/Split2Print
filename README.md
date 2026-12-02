# Split2Print

프로젝트 폴더에서 실행합니다.

```powershell
npm.cmd ci
npm.cmd start
```

[Split2Print 열기](http://127.0.0.1:4173)

1. 용지 방향을 고르고 행(위아래)과 열(좌우)을 조절합니다.
2. 레이어 영역의 **파일 추가**로 이미지나 PDF를 작업판에 놓습니다. PDF는 한 페이지마다 레이어가 생깁니다. 11쪽 이상이면 가져올 페이지만 체크할 수 있습니다.
   모서리를 끌면 레이어의 비율을 유지하고, 변 가운데를 끌거나 작업판의 mm 값을 편집하면 너비와 높이를 따로 바꿉니다. **꽉 채우기**는 인쇄 영역 전체를 채웁니다. 선택한 레이어는 **Delete** 키로 삭제할 수 있습니다.
3. 출력 미리보기에서 인쇄 여백을 확인합니다. 기본값은 사방 5mm이며 모든 용지 또는 특정 용지의 위·아래·왼쪽·오른쪽을 바꿀 수 있습니다. 기본값은 프린터에서 읽은 값이 아니므로 기종에 맞게 조절합니다.
4. A4 PDF로 저장하거나 브라우저 인쇄 창을 엽니다. 페이지는 여백을 잘라 이어 붙일 수 있게 나뉩니다. 용지별 여백이 다르면 해당 행과 열에서 공통으로 들어가는 크기로 나누고, 넓은 용지에는 빈 공간이 남습니다.

지원 형식은 JPG·JPEG·JFIF, PNG·APNG, WebP, BMP, 일반 DIB, GIF, AVIF, PDF입니다. 특수 압축 BMP/DIB는 브라우저나 파일 형식에 따라 열리지 않을 수 있습니다. 애니메이션과 PDF는 정지 이미지로 출력됩니다. 실제 프린터로 인쇄할 때는 용지 방향과 실제 크기(100%)를 지정하고 브라우저의 머리글·바닥글을 끕니다.

## 정적 배포

Node.js 24에서 아래 명령을 실행합니다.

```powershell
npm.cmd ci
npm.cmd run build
```

`dist/` 전체를 게시합니다. PDF 처리 라이브러리와 브라우저 워커, [오픈소스 고지](licenses.html), Liberation Fonts 1.07.4 대응 소스가 함께 들어갑니다. 사용자가 선택한 파일은 브라우저 안에서 처리됩니다. 정적 호스팅은 `.mjs`를 JavaScript로, `.wasm`을 WebAssembly로 제공해야 합니다.

### Cloudflare Workers

`wrangler.jsonc`는 `split2print.com`에서 `dist/`를 정적 파일로 제공하도록 구성합니다. 공개 전에 `npx.cmd wrangler deploy --dry-run`으로 설정을 확인할 수 있습니다.

```powershell
npx.cmd wrangler login
npx.cmd wrangler deploy
```

도메인이 등록된 Cloudflare 계정으로 로그인합니다. 배포 후 [split2print.com](https://split2print.com/)에서 PDF 불러오기와 분할 PDF 저장을 확인합니다.
