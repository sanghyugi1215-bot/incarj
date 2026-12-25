# 보험이슈 아카이브 · 이슈노트 (2027년 상반기)

인카금융서비스(주) 상품전략연구소의 **2027년 상반기 보험이슈 아카이브**를 GitHub에서 백업하고 GitHub Pages로 배포하기 위한 저장소입니다.
ChatGPT Sites의 원본 웹앱 **"보험이슈 아카이브 | 2027년 상반기"**(화면 브랜드 **이슈노트**)를 서버 없이도 GitHub Pages에서 그대로 쓸 수 있는 **정적 웹앱**으로 재구성했고, 원본 사이트의 프로덕션 번들·데이터 스냅샷·제작 대화 기록을 함께 보관합니다.

- 저장소: https://github.com/sanghyugi1215-bot/incarj
- 배포 주소(GitHub Pages): https://sanghyugi1215-bot.github.io/incarj/
- 원본 라이브 사이트: https://incar-issuebook-27.sanghyugi1215.chatgpt.site/
- 데이터 기준: **2026-12-25 17:23 KST 확인** — 이슈 **18건**, 주요 이슈(pins) 3건(`medical`, `split`, `rate`), 북마크 3건(`medical`, `limit`, `expense`), 저장 초안 0건, lastScan `2026-12-25 14:17:36 KST`
  (17:00 예약 작업이 예정돼 있었으나 17:23 조회 시점까지 새 자료는 없었습니다. `scripts/update_data.py`로 언제든 최신화할 수 있습니다.)

---

## 1. GitHub Pages 배포 방법

### 1) 빈 저장소 만들기 (GitHub 웹 또는 CLI)

```bash
gh repo create incarj --public   # 이 저장소는 sanghyugi1215-bot/incarj 로 생성되어 있음
```

> **공개 범위 주의**: 무료 GitHub 플랜에서 GitHub Pages를 쓰려면 저장소가 **public**이어야 합니다. 이 저장소에는 원본 사이트와 동일한 내부용 자료(핵심 요약·영업 활용 포인트·현장 전달 문구)가 들어 있으므로, 공개해도 괜찮은지 먼저 확인하세요. 공개하지 않으려면 private 저장소 + GitHub Pro(또는 다른 정적 호스팅)가 필요합니다. 원본 ChatGPT 사이트(`/api/notes`)는 2026-12-25 기준 로그인 없이 열람 가능한 상태입니다.

### 2) 이 폴더를 그대로 푸시

```bash
cd work/github-issue-archive
# (이미 git 저장소로 초기화되어 있지 않다면) git init -b main
git remote add origin https://github.com/<계정>/<저장소>.git
git push -u origin main
```

또는 `gh` CLI로 한 번에:

```bash
cd work/github-issue-archive
gh repo create <저장소> --public --source=. --push
```

### 3) GitHub Pages 켜기

GitHub 저장소 → **Settings → Pages → Build and deployment**
- **Source**: `Deploy from a branch`
- **Branch**: `main` / `/ (root)` → Save

1~2분 뒤 `https://<계정>.github.io/<저장소>/` 에서 열립니다.
루트에 `.nojekyll` 파일이 있어 Jekyll 처리 없이 정적 파일이 그대로 서빙되며, 모든 경로는 상대 경로(`./assets/...`, `./data/notes.json`)라서 **`/<저장소>/` 서브패스에서도 404 없이 동작**합니다.

---

## 2. 저장소 구조

```
.
├── index.html                  # GitHub Pages 진입점 (정적 웹앱 셸)
├── .nojekyll                   # Jekyll 비활성화 (GitHub Pages)
├── assets/
│   ├── app.js                  # 앱 로직 (바닐라 JS, 의존성 없음)
│   ├── style.css               # 원본 사이트 CSS + 정적판 보강 스타일
│   ├── seed-data.js            # data/notes.json 내장 시드 (오프라인/파일 직접 열기용)
│   ├── favicon.svg             # 원본 파비콘
│   └── health.png, policy.png, rate.png   # 주요 이슈 카드 일러스트 (원본 사이트에서 수집)
├── data/
│   ├── notes.json              # ★ 앱이 읽는 최신 데이터 (원본 GET /api/notes 형식 그대로)
│   ├── issues.md               # 18건 전체 필드를 사람이 읽는 문서로 정리
│   ├── issues.csv              # 스프레드시트용 표 (UTF-8 BOM, Excel 호환)
│   └── briefing.json           # 원본 GET /api/briefing (자동 수집 지침·선택지·기존 목록)
├── docs/
│   ├── chatgpt-conversation.md # 원본 제작 대화 "보험이슈 웹앱 제작" 원문
│   ├── scheduled-automation.md # ChatGPT 예약 작업 지침 원문 + /api/briefing instructions
│   └── chatgpt-archive-survey.md # 원본 사이트 조사·추출 보고서 (구조·API·기능 분석)
├── scripts/
│   └── update_data.py          # 원본 API → data/·assets/seed-data.js 최신화 스크립트
└── original-chatgpt-site/
    ├── site-assets/            # ChatGPT Sites 프로덕션 빌드 산출물 (HTML/JS/CSS, 원본 그대로)
    ├── site-source/            # 위 JS/CSS를 beautify한 읽기용 사본
    ├── screenshot-home.png     # 2026-12-25 16:40 KST 원본 첫 화면
    └── README.md               # 원본 번들 설명
```

---

## 3. 정적 웹앱 기능 (원본 이슈노트와 동일)

- **이슈 보관함 / 북마크 / 이슈 비교 / 콘텐츠 제작** 4개 탭과 **10종 주제별 분류**(상반기 사업계획, 계약체결비용·수수료, 평균공시이율, 판매 종료·한도 축소, 실손보험 절감제도, 건강보험, 종신보험, 연금보험, 치매·간병, 기타)
- **주요 이슈(핀) 3건** 카드 + 편집(최대 3건, 선택 순서 반영)
- **검색·필터·정렬**: 키워드(제목·요약·키워드 전체 필드), 보험종목, 출처, 발표일 기간(프리셋: 전체/2026년 12월/2027년 상반기 + 직접 입력), 정렬(최신순·오래된순·수정순·제목순), 목록/카드 보기
- **이슈 상세**: 주제·보험종목·적용 시점·핵심 요약·영업 활용 포인트·현장 전달 문구·고객용 문구 초안, 원문 링크, 문구별 복사
- **이슈 추가/수정/삭제**: 원본과 같은 입력 항목과 **중복 후보 검사**(링크 정규화 일치·제목 일치·제목/요약 유사도) 포함
- **이슈 비교표**: 2건 이상 선택 → 주제·핵심 요약·출처·발표일·적용 시점·보험종목·영업 활용 포인트·현장 전달 문구 비교
- **월별 콘텐츠 제작**: 선택 이슈로 **이달의 영업이슈**(내부용) 또는 **고객용 영업지원** 초안 자동 작성, 2027년 1~6월 월별 저장, 클립보드 복사·**TXT 다운로드**
- **이용 가이드** 모달, 모바일 반응형 레이아웃

### 원본과 달라진 점 — 저장 방식

| 항목 | 원본 (ChatGPT Sites) | 이 저장소 (GitHub Pages) |
|---|---|---|
| 데이터 읽기 | `GET /api/notes` | `./data/notes.json` (실패 시 `assets/seed-data.js`) |
| 이슈 추가·수정·삭제, 북마크, 핀, 초안 | 사이트 서버 DB (`POST /api/notes`) | **브라우저 `localStorage`** (키 `issue-note-archive.v1`) |
| 다른 기기와 공유 | 서버에 저장되어 모든 기기 동일 | **JSON 내보내기/불러오기**로 파일을 옮겨 사용 |
| 자동 수집 | ChatGPT 예약 작업(07·17시)이 서버 DB에 등록 | `scripts/update_data.py` 실행 → `data/notes.json` 커밋·푸시 |
| 주요 이슈 카드 이미지 | 사이트 루트 `/health.png` 등 | `./assets/health.png` 등으로 내장 |
| 원본 API | `/api/notes`, `/api/briefing` | 정적 호스팅이라 서버 API 없음 |

- 사이드바 하단에 **JSON 내보내기 / 불러오기 / 초기화** 버튼이 있습니다.
  - **JSON 내보내기**: 현재 이슈·북마크·핀·초안 전체를 `issue-note-archive-YYYYMMDD.json`으로 저장 (백업·다른 기기 이전용, `notes.json`과 호환 형식)
  - **불러오기**: 내보낸 JSON(또는 `data/notes.json` 형식)을 읽어 복원
  - **초기화**: 브라우저에 저장한 내용을 지우고 `data/notes.json` 기준으로 되돌리기
- 브라우저 저장 내용이 있으면 사이드바에 `내 브라우저에 저장됨 · 시각 KST`이 표시됩니다.
- `data/notes.json`이 나중에 갱신돼 새 이슈가 생기면, 로컬 저장본이 있는 브라우저에는 상단에 **"data/notes.json에 새 자료 N건이 있습니다. [최신 자료 불러오기]"** 배너가 나타납니다.
- `file://`로 `index.html`을 직접 열어도 내장 시드(`assets/seed-data.js`)로 동작합니다(단, 브라우저에 따라 `fetch`가 막히면 이 경로 사용).

---

## 4. 데이터 업데이트 방법

원본 ChatGPT 사이트의 공개 API에서 최신 자료를 받아 저장소 데이터를 갱신합니다. (Python 3 표준 라이브러리만 사용)

```bash
python3 scripts/update_data.py
# 필요 시: python3 scripts/update_data.py --site https://incar-issuebook-27.sanghyugi1215.chatgpt.site
```

갱신 파일: `data/notes.json`, `data/briefing.json`, `data/issues.md`, `data/issues.csv`, `assets/seed-data.js`
그다음 커밋·푸시하면 GitHub Pages에 반영됩니다.

```bash
git add -A && git commit -m "data: 보험이슈 아카이브 최신화" && git push
```

- 스크립트는 새 이슈 수와 `lastScan`(마지막 수집 시각)을 출력합니다. 변경이 없으면 파일 내용도 그대로입니다.
- 데이터 형식 메모: `issues[]` 각 항목은 `id, version, date(YYYY-MM-DD), topic(0~9), lines[](13종 보험종목), source, kind, url, title, effective, summary, tip, message, customer, star`이며, `pins`는 주요 이슈 id 배열(최대 3), `drafts`는 `{id, version, title, mode, month, refs[], body}` 입니다.
- 자동 수집 파이프라인을 옮기려면 `data/briefing.json`의 `instructions`(6개)와 `docs/scheduled-automation.md`가 사양서 역할을 합니다. 원본 자동 등록 이슈는 `id`가 `auto-`로 시작하고 `version`에 수집 시각(ms)이 들어갑니다.

---

## 5. 검증 결과

로컬 HTTP 서버(`python3 -m http.server`)로 이 폴더를 서빙하고 **헤드리스 Chromium(Playwright)**으로 실제 동작을 검증했습니다. 자세한 체크 내역은 검증 스크립트 실행 결과를 참고하세요.

- 페이지 로드: 콘솔 오류·404 없음, 이슈 18건 표시, `data/notes.json` 로드
- 원본 화면(스크린샷)과 동일한 레이아웃·폰트·색상·주요 이슈 카드 3건(일러스트 포함)
- 사이드바 탭 이동, 주제별 분류 필터(카운트), 검색, 보험종목·출처 필터, 기간 설정, 정렬, 목록/카드 보기
- 이슈 상세 모달, 북마크 토글(localStorage 저장), 이슈 추가/수정/삭제 + 중복 후보 경고
- 선택 → 이슈 비교표, 콘텐츠 제작(내부용/고객용) → 초안 저장 → TXT 다운로드 → 새로고침 후에도 유지
- 주요 이슈 편집(핀 3건 교체), 이용 가이드
- JSON 내보내기 → 초기화 → 불러오기 복원
- 서브패스 배포 시나리오(`/repo-name/` 아래 서빙)도 상대 경로로 404 없이 동작

---

## 6. 원본 아카이브 참고 문서

- `docs/chatgpt-archive-survey.md` — 원본 사이트 조사 보고서 (기능·API·DB 구조, 2026-12-25 16:35 스냅샷)
- `docs/chatgpt-conversation.md` — ChatGPT 대화 "보험이슈 웹앱 제작" 원문
- `docs/scheduled-automation.md` — 매일 07:00·17:00 KST 자동 업데이트 예약 작업 지침
- `original-chatgpt-site/` — ChatGPT Sites 프로덕션 빌드 산출물과 복원 소스 (원본 그대로 보관)

> 원본 ChatGPT Sites에는 소스 내보내기 기능이 없어, 위 `original-chatgpt-site/`는 당시 서빙되던 HTML/JS/CSS 빌드 산출물입니다. 이 저장소의 `index.html`+`assets/app.js`는 그 화면과 기능을 바탕으로 서버 없이 다시 구현한 것입니다.
