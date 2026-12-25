# '보험이슈 아카이브'(이슈노트) 전체 추출 아카이브

수집 시각: **2026-12-25 16:35~16:42 KST** · 수집자: 백그라운드 조사 태스크 `handoffs/🔍-gpt-보험이순-아카이브-찾기`

## 1. 결론 — 무엇을 찾았나

사용자가 말한 **"Gpt가 만든 보험이순 아카이브"**는 실제로는 **"보험이슈 아카이브"**이며,
ChatGPT **Sites** 기능으로 2026-12-25 오전에 만들어진 **웹앱(Next.js 사이트)**이다. 문서 모음이 아니라 서버에 데이터를 저장하는 웹 애플리케이션이다.

| 항목 | 값 |
|---|---|
| 사이트 카드 이름 | **보험이슈 아카이브 \| 2027년 상반기** |
| 앱 내부 브랜드/화면 제목 | **이슈노트** (브라우저 탭 제목: `이슈노트 \| 2027년 상반기 보험이슈`, H1: `보험이슈 아카이브`, 배지: `2027년 상반기`) |
| 사이트 설명(meta) | 상품전략연구소의 보험이슈 검색, 비교 및 콘텐츠 작성 |
| 라이브 URL | https://incar-issuebook-27.sanghyugi1215.chatgpt.site/ |
| Site ID | `appgprj_6b2dd172873c81919f34cf2fcd8cdde5` |
| 접근 상태 | **"누구나 볼 수 있음"** — 16:35 KST에 로그인 쿠키 없이 HTML·API 모두 응답(공개) 확인. ※ 대화 첫 답변(11:27) 때는 "본인만 접근 가능한 비공개"라고 안내됐고, 두 번째 답변(14:17) 카드에는 "누구나 볼 수 있음"으로 표시됨 |
| 만든 시점 | 대화 2026-12-25 오전 11:13 시작 → 13m 26s 뒤(약 11:27) 사이트 완성. 오후 2:13 "매일 업데이트도 되는건가" → 자동 업데이트 설정(3m 52s, 약 14:17) |
| 만든 대화 | **보험이슈 웹앱 제작** — https://chatgpt.com/c/6b2dd151-51b4-83ec-a5e2-3bed3c3608eb (계정 sanghyugi1215@gmail.com, ChatGPT Plus) |
| 사이트 설정 탭(16:43 KST) | 사이트 제목 `보험이슈 아카이브 \| 2027년 상반기` · 맞춤 도메인 없음 · 공유: **누구나 볼 수 있음** · 데이터베이스 테이블 `records`(3행) |
| 현재 데이터 | 이슈 **18건**(초기 등록 16건 + 14:17 자동등록 테스트 2건), 주요 이슈(pins) 3건, 북마크(star) 3건, 저장 초안 0건, lastScan 2026-12-25 14:17:36 KST |

> ⚠️ **변동 주의**: ChatGPT 예약 작업이 **2026-12-25 오후 5:00(KST)에 첫 실행** 예정(실행 기록 아직 없음)이라, 이 스냅샷은 16:35 KST 기준이며 17:00 이후 데이터가 늘어날 수 있다. 다시 받으려면 `curl https://incar-issuebook-27.sanghyugi1215.chatgpt.site/api/notes` (로그인 불필요).

## 2. 무슨 형태인가 (기술 구조)

- ChatGPT Sites가 생성한 **Next.js(vinext/RSC) 풀스택 앱** — 정적 HTML 한 장이 아니라 서버 렌더 + API 라우트 2개 + ChatGPT Sites 데이터베이스로 구성.
- 라우트 매니페스트(프레임워크 청크에서 확인)는 정확히 3개:
  - `route:/` (페이지 1개, layout 1개)
  - `route:/api/notes`
  - `route:/api/briefing`
- **데이터 저장**: ChatGPT Sites → 사이트 → **데이터베이스** 탭의 `records` 테이블 (id / data / version). 16:40 KST 기준 행 3개:
  - `issue:auto-184fee7cd2a8f2d287ec2f1a569e514394e8` (12-24 보험저널 후속기사)
  - `issue:auto-1bdb0bf5a30e712b9565841ee032eed26a26` (12-23 연합뉴스 실손료 인상)
  - `scan:latest` (`{}`) — 마지막 스캔 표식
  - 나머지 **초기 16건은 앱 코드(번들) 안의 시드 데이터** `Me`로 들어 있고, 서버가 DB 레코드와 합쳐 `/api/notes`로 내려줌.
- **클라이언트-서버 통신**: 앱은 `GET /api/notes`로 전체 상태를 읽고, 180초 간격(및 탭이 다시 보일 때) `lastScan`이 새로우면 재조회. 저장은 `POST /api/notes`.
- **GitHub 관점**: ChatGPT Sites UI에는 코드 편집기·다운로드·내보내기 기능이 없다(편집 버튼은 클릭해 주석을 다는 '사이트 편집' 모드). 서버 소스맵도 없음. 원본 TS/TSX가 아니라 **프로덕션 빌드 산출물**(HTML/JS/CSS)과 API 데이터를 그대로 확보한 상태다.

## 3. 앱 기능 (번들 코드·화면에서 확인)

- 좌측 사이드바: **이슈 보관함 / 북마크 / 이슈 비교 / 콘텐츠 제작**, 주제별 분류 카운트 10개(상반기 사업계획 2, 계약체결비용·수수료 5, 평균공시이율 1, 판매 종료·한도 축소 2, 실손보험 절감제도 2, 건강보험 1, 종신보험 1, 연금보험 2, 치매·간병 2), 최근 확인 시각, **이용 가이드**, 하단 "상품전략연구소 인카금융서비스".
- 상단: 제목 "보험이슈 아카이브 · 2027년 상반기", **+ 이슈 추가** 버튼, **주요 이슈**(pins, 최대 3건) 카드 3개 + 편집.
- 검색/필터: 키워드(제목·요약·키워드 전체 필드), 보험종목, 출처, 기간(발표일 from~to), 정렬(최신순/오래된순/수정순/제목순), 목록/카드 보기.
- **이슈 상세/편집**: 제목, 핵심 요약, 주제(10개 중 1), 보험종목(복수), 출처, 자료유형, 원문 URL, 발표일, 적용 시점(effective), 영업 활용 포인트(tip), 현장 전달 문구(message), 고객용 문구(customer), 북마크(star). 삭제·수정·원문 연결.
- **중복 확인**: 저장 전에 URL 정규화(호스트+경로+`idxno` 등) 일치, 제목 일치, 제목 바이그램 유사도 ≥0.55, 요약 유사도 ≥0.52로 후보 경고.
- **이슈 비교**: 목록에서 2건 이상 체크 선택 → 주제/핵심 요약/출처/발표일/적용 시점/보험종목/영업 활용 포인트/현장 전달 문구 비교표.
- **콘텐츠 제작**: 여러 이슈 선택 → **이달의 영업이슈** 내부용 초안 또는 **고객용 영업지원** 초안(고객용은 customer 문구만 사용, 없으면 `[고객용 문구 작성 필요]`), 2027-01~2027-06 월별 저장, 클립보드 복사·TXT 다운로드, 초안 저장(draft).
- **이용 가이드** 문구: "매일 07시와 17시(한국시간)에 확인… 후속 보도는 기존 자료와 별도로 등록" 등.

## 4. 데이터 스냅샷 (16:35 KST)

- `data/notes.json` — `GET /api/notes` 원본 응답 그대로
  ```
  { issues: [18], drafts: [], pins: ["medical","split","rate"], version: 0, lastScan: 1798175856539 }
  ```
  - 이슈 필드: `id, version, date, topic(0~9 정수), lines[], source, kind, url, title, effective, summary, tip, message, customer, star`
  - 정적 시드 16건 version=0, 자동등록 2건 version=1798175856539(=14:17:36 KST)
  - 북마크(star=true): `medical`, `limit`, `expense` / 주요 이슈(pins): `medical`, `split`, `rate`
- `data/notes.pretty.json` — 위 원본을 들여쓰기한 것
- `data/issues.md` — 18건 전체를 사람이 읽는 문서로 정리(모든 필드)
- `data/issues.csv` — 18건 표(UTF-8 BOM, Excel 호환)
- `data/briefing.json` / `data/briefing.pretty.json` — `GET /api/briefing` 원본 (자동 수집 지침 6개, 선택지 목록, lastScan, existing 18건 요약)

### 18건 이슈 목록 (발표일 최신순, 화면 정렬)

| # | id | 발표일 | 주제 | 제목 | 출처 |
|---|---|---|---|---|---|
| 1 | auto-184fee7cd2a8f2d287ec2f1a569e514394e8 | 2026-12-24 | 계약체결비용·수수료 | 분급제 앞둔 보험사, 수수료율과 계약당 지급액 재검토 | 보험저널 |
| 2 | medical | 2026-12-23 | 실손보험 절감제도 | 실손보험료 절감, 유지와 전환의 차이 | 금융감독원 |
| 3 | commission | 2026-12-23 | 계약체결비용·수수료 | 4년 분급에 따른 GA 수수료 비교 기준 | 보험저널 |
| 4 | auto-1bdb0bf5a30e712b9565841ee032eed26a26 | 2026-12-23 | 실손보험 절감제도 | 2027년 실손보험료 평균 9.2% 인상, 개인별 갱신액 확인 | 연합뉴스 |
| 5 | limit | 2026-12-17 | 판매 종료·한도 축소 | 수술비·치료비 가입한도, 보험사별 적용 시점 차이 | 보험저널 |
| 6 | disclosure | 2026-12-15 | 계약체결비용·수수료 | 계약체결비용 공시 확대, 연령·납기별 점검 사항 | 보험저널 |
| 7 | longevity | 2026-12-14 | 연금보험 | 장수 위험과 종신연금의 노후소득 보장 역할 | 보험연구원 |
| 8 | health | 2026-12-09 | 건강보험 | 건강보험 인수기준 개정과 담보별 가입 조건 | 보험저널 |
| 9 | life | 2026-12-02 | 종신보험 | 단기납 종신·경영인정기보험 개정 전망 | 보험저널 |
| 10 | expense | 2026-11-26 | 계약체결비용·수수료 | 판매수수료 지급한도와 계약체결비용 공시 변경 | 금융위원회 |
| 11 | care | 2026-11-13 | 치매·간병 | 재가급여 확대에 따른 치매·간병 보장 점검 | 보험저널 |
| 12 | assumption | 2026-11-04 | 상반기 사업계획 | 계리가정 관리 강화와 상품전략 점검 | 금융위원회 |
| 13 | plan | 2026-10-22 | 상반기 사업계획 | 2027년 보험산업 성장률 3.5% 전망과 상반기 사업계획 | 보험연구원 |
| 14 | pension | 2026-10-21 | 연금보험 | 연금저축보험 예상 연금액과 실제 수령액의 차이 | 연합뉴스 |
| 15 | rate | 2026-09-29 | 평균공시이율 | 평균공시이율 2.25%, 종신보험에 미칠 영향 | 보험저널 |
| 16 | stop | 2026-09-23 | 판매 종료·한도 축소 | 700종신 판매 중단 이후 생보사 상품 구성 변화 | 보험저널 |
| 17 | dementia | 2026-07-14 | 치매·간병 | 치매 진단비와 장기 간병비의 보장 공백 | 보험저널 |
| 18 | split | 2026-06-30 | 계약체결비용·수수료 | 2027년 판매수수료 4년 분급제 시행 | 금융위원회 |

## 5. API (동작 관찰 기준)

- **`GET /api/notes`** → `{issues, drafts, pins, version, lastScan}`. (로그인 없이 200 응답, `cache-control: private, no-store`)
- **`POST /api/notes`** — 앱 코드에서 확인한 요청 형식:
  ```json
  { "kind": "issue" | "pins" | "draft", "id": "<이슈 id 또는 'top'>", "version": <현재 버전>, "value": <객체 | 배열 | null> }
  ```
  - 응답 JSON에 새 `version` 포함. 버전 불일치 시 409("다른 창에서 수정되었습니다…"), 입력값·링크·글자 수 문제 시 400.
  - `pins`의 value는 id 배열(최대 3건), `issue` value에 null을 주면 삭제(코드상 동작), `draft`는 월별 초안.
- **`GET /api/briefing`** → `{instructions[6], topics[10], lines[13], kinds[3], lastScan, existing[18]}` — 자동 수집 에이전트용. `instructions` 전문은 `scheduled-automation.md`.
- **`POST /api/briefing`** — body `{items:[...], complete:true|false}` (배치 최대 30). item 키: `title, summary, topic, lines, source, kind, url, date, effective, tip, message, customer` (+ 후속 보도면 `previous`, `change`).
- 서버 라우트 핸들러 원본 코드는 공개 번들에 포함되지 않아 직접 확보 못 함(위 형식은 클라이언트 코드·`instructions`·관찰로 정리).

## 6. 자동 업데이트 (ChatGPT 예약 작업)

`scheduled-automation.md` 참조. 요약: **매일 07:00·17:00 KST**, Automation ID `Automation_85b273a31a2c81919a288a8d7bacff23`, 첫 실행 2026-12-25 17:00, 실행 기록 0건. 지침 원문과 서버 `instructions` 전문, 선택지 목록이 들어 있음.

## 7. 파일 목록

```
work/gpt-archive/
├── README.md                      ← 이 문서
├── chatgpt-conversation.md        ← ChatGPT 대화 "보험이슈 웹앱 제작" 원문(사용자·답변·표 전부)
├── scheduled-automation.md        ← 예약 작업 지침 원문 + /api/briefing instructions 전문
├── screenshot-home.png            ← 16:40 KST 사이트 첫 화면 스크린샷
├── data/
│   ├── notes.json                 ← GET /api/notes 원본 (18건, pins, drafts, version, lastScan)
│   ├── notes.pretty.json
│   ├── briefing.json              ← GET /api/briefing 원본
│   ├── briefing.pretty.json
│   ├── issues.md                  ← 18건 전 필드 사람용 문서
│   └── issues.csv                 ← 18건 표 (Excel)
├── site-assets/                   ← 라이브 사이트 프로덕션 빌드 산출물 (그대로)
│   ├── index.html                 ← "/" HTML (39,647 B)
│   ├── page-DmtfxFZk.js           ← 앱 UI 코드 전체 + 시드 16건 (49,927 B, 원본 minified)
│   ├── index-BJqK_lnv.js          ← Next/vinext 런타임·라우트 매니페스트 (193,274 B)
│   ├── framework-D_rUT4EX.js      ← React/프레임워크 (190,152 B)
│   ├── rolldown-runtime-C60lm6uB.js, layout-segment-context-Du9Xg2Bu.js
│   ├── index.CnoiLr0w.css         ← 스타일 전체 (18,327 B)
│   └── favicon.svg
└── site-source/                   ← 위 JS/CSS를 jsbeautifier로 풀어 쓴 읽기용 사본 (동작 동일, 이름 축약은 그대로)
    ├── page.pretty.js             ← 1,961줄. 시드 데이터(Me)·중복검사·저장 로직·모든 화면 코드
    ├── index.pretty.js            ← 9,980줄. 프레임워크 청크
    └── index.pretty.css           ← 597줄
```

### 수집·검증 방법

- 라이브 사이트·API는 로그인 없이 `curl`로 직접 받음(200 응답 확인). 페이지 렌더·동작은 원격 브라우저(chatgpt.com 로그인 상태)에서 확인.
- ChatGPT 대화는 chatgpt.com 페이지 DOM 텍스트를 그대로 옮김(표 포함). 전역 검색 "보험이슈" 결과 4건 중 이 아카이브 관련은 ① 이 대화 ② 사이트 카드 ③④ 12월 21일 PDF/문서 초안("27년 상반기 주요 보험이슈 (초안).pdf", "2027년 보험이슈 초안") — ③④는 이 웹앱과 별개인 사전 초안 문서.
- 사이트 설정·데이터베이스·예약 탭은 chatgpt.com/space?tab=suggested&artifact=sites&site_path=/sites/appgprj_6b2dd172873c81919f34cf2fcd8cdde5/... 에서 확인.
- 브라우저 세션은 작업 종료 시 닫음(`browser_close`).

## 8. GitHub로 옮길 때 참고 (다음 단계용)

- ChatGPT Sites는 **원본 소스 내보내기를 제공하지 않음** → GitHub에 올릴 수 있는 것은 (a) 이 폴더의 빌드 산출물 + 데이터 스냅샷, (b) `site-source/*.pretty.js`를 바탕으로 재구성한 소스, (c) 새 정적/서버리스 구현 중 선택.
- 라이브 사이트는 API 라우트(`/api/notes`, `/api/briefing`)와 Sites DB에 의존하므로, **GitHub Pages 같은 정적 호스팅에 그대로 올리면 저장 기능은 동작하지 않음**(읽기 전용 미리보기라면 `data/notes.json`을 시드로 넣고 fetch 경로만 바꾸면 가능). 저장·자동수집까지 유지하려면 서버(예: Vercel/Cloudflare Functions + KV/JSON 저장소)나 별도 백엔드가 필요.
- 16건 시드 데이터 + 2건 자동등록 = 18건 전체가 `data/notes.json`에 있으므로, 새 앱의 초기 데이터로 그대로 쓸 수 있음. `data/briefing.json`의 `instructions`는 자동 수집 파이프라인을 옮길 때의 사양서 역할.
- 주의: 현재 사이트(및 `/api/notes`)는 **로그인 없이 열람 가능**("누구나 볼 수 있음"). GitHub에 올릴 때 공개 범위(내부 수수료·영업 문구 포함)를 사용자와 확인하는 것이 좋음.
