# CleanDC (MV3 Fork)

> **Fork Notice**: [CleanDC/CleanDC](https://github.com/CleanDC/CleanDC) (Author: Sunny Holic, License: GPL-3.0)를 최신 Chromium / Naver Whale **Manifest V3** 및 **2026년 DCInside 레이아웃**에 맞게 포팅·수정한 포크입니다.

DCInside Chromium/Whale extension — 쾌적한 갤질을 위해

## 포크 주요 변경 사항 (v4.1.8+)
- **Manifest V3 완전 전환**: Service Worker(`background.js`), `chrome.action`, `chrome.contextMenus.onClicked`, `chrome.storage.local`(고정 짤방), `chrome.runtime.getURL`, `host_permissions`, `web_accessible_resources`(`files/*`) 적용
- **NSFW(후방주의 AI) 비활성화**: MV3 Service Worker 제약(`Image`/`unsafe-eval`)으로 인해 `@tensorflow/tfjs`·`nsfwjs` 제거 및 UI 미지원 표시
- **최신 Chromium 스트리밍 파싱 수정**: 목록 `MutationObserver` 조기 `disconnect()`로 인해 일부 게시글 차단 및 우클릭 메뉴가 누락되던 버그 수정
- **2026년 DCInside UI 대응 (슬림형 840px)**:
  - 상단 헤더(`h1.dclogo` 숨김 + 30px 슬림 `.area_links` 바 유지)
  - 최근 방문 바(`.visit_bookmark` / `.newvisit_box` 840px 정렬)
  - 댓글·대댓글(`.addbox` 구조 Flex 1줄 정렬) 및 댓글 입력창 폭 보정
  - 본문/이미지 `900px` 초과 방지 및 좌측 플로팅 광고 레일(`.stickyunit_rail`) 숨김
  - 글쓰기 에디터(Summernote) `HTML` 체크박스 위치 보정
- **GitHub Actions 자동 빌드**: 푸시 시 `build.zip` 아티팩트 자동 생성, `v*` 태그 푸시 시 GitHub Release 자동 발행

## 설치 방법
### 방법 1: GitHub Actions / Releases에서 `build.zip` 받기 (권장)
1. 이 저장소의 **Actions** 탭(최신 성공 워크플로의 `CleanDC-mv3-build` 아티팩트) 또는 **Releases**에서 `build.zip` 다운로드 후 원하는 로컬 폴더에 압축 해제
2. 브라우저에서 `whale://extensions` (또는 `chrome://extensions`) 열기
3. **개발자 모드** 활성화 → **압축해제 된 확장앱 설치 (압축 해제된 확장 프로그램 로드)** 클릭 → 압축 푼 폴더(`manifest.json`이 있는 폴더) 선택

### 방법 2: 로컬에서 직접 빌드
```powershell
npm install --legacy-peer-deps
# PowerShell
$env:NODE_OPTIONS = '--openssl-legacy-provider'
npm run prod
# (bash / macOS / Linux)
# NODE_OPTIONS=--openssl-legacy-provider npm run prod
```
빌드 완료 후 생성된 `build/` 폴더를 브라우저의 **압축 해제된 확장 프로그램 로드**로 등록합니다.

## Directory Structure
```
CleanDC
├─┬ helper          - 브라우저에 Inject 되는 헬퍼 파일들
│ └── helper.js     - 진입점
├── icons
├─┬ pages           - 보여주는 페이지를 가진 요소들
│ ├── assets
│ ├── components    - Vue 컴포넌트들
│ ├── options.html
│ ├── options.js    - 옵션 페이지 진입점
│ ├── Options.vue
│ ├── popup.html
│ ├── popup.js      - 팝업 페이지 진입점
│ ├── Popup.vue
│ └── theme.js
├─┬ src
│ ├── background.js - 백그라운드 스크립트
│ ├── cleandc.js    - 콘텐트 스크립트
│ ├── css
│ ├── font
│ ├─┬ functions     - 클린디씨 주요 기능들
│ │ └── index.js    - 기능들을 이곳에 나열
│ └── sw.js
└── utils
```

## Functions

확장 프로그램의 주요 기능들  
특정 시점에 옵션의 설정값을 참조하여 작동

### Lifecycle

`functions`에 파일을 추가하고 `export default` 오브젝트의 속성으로 사용합니다.

| Lifecycle   | 시점                  | 파라미터                            |
| ----------- | --------------------- | ----------------------------------- |
| head        | 헤드 나옴             | head Element, options Promise       |
| body        | 바디 나옴             | body Element, options Promise       |
| list        | 글 목록 나옴          | list Element, options Promise       |
| listCreated | 글 목록 엘리먼트 생성 | list Element, options Promise       |
| article     | 글 내용 나옴          | article Element, options Promise    |
| attachment  | 첨부파일 나옴         | attachment Element, options Promise |
| comments    | 댓글 목록 발생(지속)  | comments Element, options Promise   |
| ready       | 도큐먼트 로딩 완료    | options Promise                     |
| update      | 옵션 변경 발생        | options Object                      |

#### 예시
```js
export default {
  list (head, options) {
    // 글목록 관련 기능
  },
  update (options) { 
    // 기능 새로운 옵션 적용
  },
  // body, head, article ...
}
```

## 실행 & 빌드
| 설명     | 명령어           |
| -------- | ---------------- |
| 개발모드 | `npx webpack -w` |
| zip빌드  | `npm run build`  |

## License
GPL-3.0
