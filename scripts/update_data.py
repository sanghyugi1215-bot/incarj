#!/usr/bin/env python3
"""보험이슈 아카이브 데이터 최신화 스크립트 (표준 라이브러리만 사용)

ChatGPT Sites의 공개 API에서 최신 이슈를 받아와 저장소의 데이터 파일을 갱신합니다.

  python3 scripts/update_data.py                 # 기본 사이트에서 받아오기
  python3 scripts/update_data.py --site https://incar-issuebook-27.sanghyugi1215.chatgpt.site

갱신되는 파일
  data/notes.json          GET /api/notes 원본 (앱이 읽는 데이터)
  data/briefing.json       GET /api/briefing 원본
  data/issues.md           사람이 읽는 이슈 목록
  data/issues.csv          스프레드시트용 표 (UTF-8 BOM)
  assets/seed-data.js      오프라인/파일 직접 열기용 내장 시드 (data/notes.json과 동일)

갱신 후 GitHub에 커밋·푸시하면 GitHub Pages 앱이 새 데이터를 표시합니다.
(이미 브라우저에 수정 내용을 저장한 경우, 페이지의 '최신 자료 불러오기' 안내로 반영합니다.)
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SITE = "https://incar-issuebook-27.sanghyugi1215.chatgpt.site"

TOPICS = ["상반기 사업계획", "계약체결비용·수수료", "평균공시이율", "판매 종료·한도 축소", "실손보험 절감제도",
          "건강보험", "종신보험", "연금보험", "치매·간병", "기타"]
KST = dt.timezone(dt.timedelta(hours=9))


def fetch_json(url: str, timeout: int = 40):
    req = urllib.request.Request(url, headers={"Accept": "application/json", "User-Agent": "issue-note-archive-updater/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as res:
        return json.loads(res.read().decode("utf-8"))


def kst_from_ms(ms) -> str:
    if not ms:
        return "(없음)"
    return dt.datetime.fromtimestamp(int(ms) / 1000, KST).strftime("%Y-%m-%d %H:%M:%S")


def topic_name(issue) -> str:
    t = issue.get("topic")
    return TOPICS[t] if isinstance(t, int) and 0 <= t < len(TOPICS) else "기타"


def dot(date: str) -> str:
    return str(date or "").replace("-", ".")


def build_issues_md(notes: dict, site: str, fetched_kst: str) -> str:
    issues = notes.get("issues", [])
    pins = notes.get("pins", [])
    drafts = notes.get("drafts", [])
    lines = [
        "# 보험이슈 아카이브 (이슈노트) — 전체 이슈 목록",
        "",
        f"- 출처: {site}/api/notes ({fetched_kst} KST 조회)",
        f"- 이슈 {len(issues)}건 · 북마크(pins) {len(pins)}건({', '.join(pins) or '없음'}) · 저장 초안(drafts) {len(drafts)}건 · "
        f"version {notes.get('version', 0)} · lastScan {kst_from_ms(notes.get('lastScan'))} KST ({notes.get('lastScan', 0)})",
        "",
    ]
    for i, e in enumerate(issues, 1):
        lines.append(f"## {i}. {e.get('title', '')}")
        lines.append("")
        lines.append(
            f"- **id**: `{e.get('id', '')}` | **발표일**: {e.get('date', '')} | **주제**: {topic_name(e)} (topic={e.get('topic')}) | "
            f"**보험종목**: {', '.join(e.get('lines', []))} | **출처**: {e.get('source', '')} | **자료유형**: {e.get('kind', '')} | "
            f"**북마크(star)**: {'예' if e.get('star') else '아니오'} | **version**: {e.get('version', 0)}"
        )
        lines.append(f"- **적용 시점**: {e.get('effective', '')}")
        lines.append(f"- **원문 링크**: {e.get('url', '')}")
        lines.append(f"- **핵심 요약**: {e.get('summary', '')}")
        lines.append(f"- **영업 활용 포인트(tip)**: {e.get('tip', '')}")
        lines.append(f"- **현장 전달 문구(message)**: {e.get('message', '')}")
        lines.append(f"- **고객용 문구(customer)**: {e.get('customer', '') or '(없음)'}")
        lines.append("")
    return "\n".join(lines)


def write_issues_csv(path: Path, notes: dict) -> None:
    header = ["no", "id", "date", "topic_index", "topic", "lines", "source", "kind", "title", "effective", "url",
              "star", "version", "summary", "tip", "message", "customer"]
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(header)
        for i, e in enumerate(notes.get("issues", []), 1):
            w.writerow([
                i, e.get("id", ""), e.get("date", ""), e.get("topic", ""), topic_name(e),
                " / ".join(e.get("lines", [])), e.get("source", ""), e.get("kind", ""), e.get("title", ""),
                e.get("effective", ""), e.get("url", ""), 1 if e.get("star") else 0, e.get("version", 0),
                e.get("summary", ""), e.get("tip", ""), e.get("message", ""), e.get("customer", ""),
            ])


def main() -> int:
    ap = argparse.ArgumentParser(description="보험이슈 아카이브 데이터 최신화")
    ap.add_argument("--site", default=DEFAULT_SITE, help="ChatGPT Sites 주소 (기본값: %(default)s)")
    args = ap.parse_args()
    site = args.site.rstrip("/")

    data_dir = ROOT / "data"
    data_dir.mkdir(exist_ok=True)
    notes_path = data_dir / "notes.json"

    old_ids = set()
    old_last_scan = 0
    if notes_path.exists():
        try:
            old = json.loads(notes_path.read_text(encoding="utf-8"))
            old_ids = {i.get("id") for i in old.get("issues", [])}
            old_last_scan = int(old.get("lastScan") or 0)
        except Exception:
            pass

    print(f"[1/3] GET {site}/api/notes")
    notes = fetch_json(f"{site}/api/notes")
    if not isinstance(notes, dict) or not isinstance(notes.get("issues"), list):
        print("오류: /api/notes 응답 형식이 예상과 다릅니다.", file=sys.stderr)
        return 1

    notes_path.write_text(json.dumps(notes, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (ROOT / "assets" / "seed-data.js").write_text(
        "/* data/notes.json과 같은 내용입니다. scripts/update_data.py가 자동 생성합니다. */\n"
        "window.__ISSUE_NOTES__ = " + json.dumps(notes, ensure_ascii=False) + ";\n", encoding="utf-8")

    print(f"[2/3] GET {site}/api/briefing")
    try:
        briefing = fetch_json(f"{site}/api/briefing")
        (data_dir / "briefing.json").write_text(json.dumps(briefing, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    except Exception as exc:  # 브리핑은 참고 자료이므로 실패해도 notes 갱신은 유지
        print(f"  경고: /api/briefing을 받지 못했습니다 ({exc}). data/briefing.json은 그대로 둡니다.")

    now_kst = dt.datetime.now(KST).strftime("%Y-%m-%d %H:%M")
    (data_dir / "issues.md").write_text(build_issues_md(notes, site, now_kst), encoding="utf-8")
    write_issues_csv(data_dir / "issues.csv", notes)

    issues = notes.get("issues", [])
    new_ids = [i.get("id") for i in issues if i.get("id") not in old_ids]
    print(f"[3/3] 완료 — 이슈 {len(issues)}건 (새 자료 {len(new_ids)}건), lastScan {kst_from_ms(notes.get('lastScan'))} KST")
    if new_ids:
        print("  새 이슈:", ", ".join(new_ids))
    elif notes.get("lastScan") == old_last_scan:
        print("  변경 없음 (lastScan 동일)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
