/*
 * 이슈노트 | 2027년 상반기 보험이슈 — GitHub Pages 정적판
 *
 * 원본: ChatGPT Sites "보험이슈 아카이브" (https://incar-issuebook-27.sanghyugi1215.chatgpt.site/)
 * 서버(/api/notes) 대신 ./data/notes.json 을 읽고, 추가·수정·삭제는 브라우저 localStorage에
 * 저장합니다. JSON 내보내기/불러오기로 백업·이전이 가능합니다.
 */
(() => {
  'use strict';

  const TOPICS = ['상반기 사업계획', '계약체결비용·수수료', '평균공시이율', '판매 종료·한도 축소', '실손보험 절감제도', '건강보험', '종신보험', '연금보험', '치매·간병', '기타'];
  const SHORT = ['사업계획', '수수료 제도', '공시이율', '판매·한도', '실손보험', '건강보험', '종신보험', '연금보험', '치매·간병', '기타'];
  const LINES = ['공통', '실손보험', '건강보험', '종신보험', '연금보험', '치매보험', '간병보험', '암보험', '정기보험', '운전자보험', '어린이보험', '변액보험', '기타'];
  const KINDS = ['보도자료', '연구자료', '언론기사', '내부자료', '기타'];
  const MONTHS = ['1', '2', '3', '4', '5', '6'].map((m) => '2027-0' + m);
  const MODES = ['이달의 영업이슈', '고객용 영업지원'];
  const SORTS = ['최신순', '오래된순', '수정순', '제목순'];
  const TABS = ['이슈 보관함', '북마크', '이슈 비교', '콘텐츠 제작'];
  const TAB_ICONS = ['archive', 'bookmark', 'columns-2', 'files'];
  const ROWS = ['주제', '핵심 요약', '출처', '발표일', '적용 시점', '보험종목', '영업 활용 포인트', '현장 전달 문구'];
  const STORE_KEY = 'issue-note-archive.v1';
  const DEFAULT_ISSUE = {
    id: '', version: 0, date: '', topic: 0, lines: [], source: '', kind: KINDS[0], url: '',
    title: '', effective: '', summary: '', tip: '', message: '', customer: '', star: false
  };

  /* lucide icon path data (원본 번들에서 추출) */
  const ICONS = {"archive": "<rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\"/><path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\"/><path d=\"M10 12h4\"/>", "arrow-down-wide-narrow": "<path d=\"m3 16 4 4 4-4\"/><path d=\"M7 20V4\"/><path d=\"M11 4h10\"/><path d=\"M11 8h7\"/><path d=\"M11 12h4\"/>", "book-open": "<path d=\"M12 5v16\"/><path d=\"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z\"/>", "bookmark": "<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>", "building-2": "<path d=\"M10 12h4\"/><path d=\"M10 8h4\"/><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\"/><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\"/>", "calendar-days": "<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M8 13h.01\"/><path d=\"M12 13h.01\"/><path d=\"M16 13h.01\"/><path d=\"M8 17h.01\"/><path d=\"M12 17h.01\"/><path d=\"M16 17h.01\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>", "chevron-down": "<path d=\"m6 9 6 6 6-6\"/>", "chevron-right": "<path d=\"m9 18 6-6-6-6\"/>", "circle-alert": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>", "circle-question-mark": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>", "clipboard-list": "<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M12 11h4\"/><path d=\"M12 16h4\"/><path d=\"M8 11h.01\"/><path d=\"M8 16h.01\"/>", "columns-2": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 3v18\"/>", "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>", "upload": "<path d=\"M12 3v12\"/><path d=\"m17 8-5-5-5 5\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/>", "download": "<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>", "external-link": "<path d=\"M15 3h6v6\"/><path d=\"M10 14 21 3\"/><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>", "file-text": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>", "files": "<path d=\"M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"/><path d=\"M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z\"/><path d=\"M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1\"/>", "layout-grid": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>", "list": "<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>", "menu": "<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>", "pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>", "pin": "<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>", "plus": "<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>", "search": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>", "sliders-horizontal": "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>", "trash-2": "<path d=\"M10 11v6\"/><path d=\"M14 11v6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\"/><path d=\"M3 6h18\"/><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>", "x": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>"};

  /* ---------- 작은 도우미 ---------- */
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function uuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }
  function dot(d) { return String(d || '').replaceAll('-', '.'); }
  function todayKST() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  function fmtKST(ts) { return new Date(Number(ts) + 9 * 3600e3).toISOString().slice(5, 16).replace('-', '.').replace('T', ' '); }
  function stampKST() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replaceAll('-', ''); }
  function uniqueSorted(arr) { return [...new Set(arr)].sort((a, b) => a.localeCompare(b, 'ko')); }
  function toggleIn(arr, v) { return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]; }

  function el(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k of Object.keys(attrs)) {
        const v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'style') node.style.cssText = v;
        else if (k === 'on') { for (const ev of Object.keys(v)) node.addEventListener(ev, v[ev]); }
        else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'required' || k === 'hidden' || k === 'open' || k === 'selected') node[k] = v;
        else if (k === 'maxLength') node.maxLength = v;
        else if (k === 'rows') node.rows = v;
        else if (v === true) node.setAttribute(k, '');
        else node.setAttribute(k, v);
      }
    }
    const add = (c) => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) { c.forEach(add); return; }
      node.append(c.nodeType ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return node;
  }

  function svgEl(name, size, extraClass, opts) {
    const o = opts || {};
    const tpl = document.createElement('template');
    tpl.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (size || 24) + '" height="' + (size || 24) +
      '" viewBox="0 0 24 24" fill="' + (o.fill || 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-' +
      name + (extraClass ? ' ' + extraClass : '') + '" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
    return tpl.content.firstElementChild;
  }

  /* ---------- 원본과 같은 검색·중복 검사 규칙 ---------- */
  function norm(s) { return String(s == null ? '' : s).normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣]/g, ''); }

  function matches(issue, query) {
    const hay = norm([issue.title, TOPICS[issue.topic], ...(issue.lines || []), issue.source, issue.kind, issue.summary, issue.effective, issue.tip, issue.message, issue.customer].join(' '));
    return String(query || '').trim().split(/\s+/).every((tok) => hay.includes(norm(tok)));
  }

  function urlKey(u) {
    try {
      const t = new URL(String(u || '').trim());
      if (t.searchParams.has('idxno')) return t.hostname.replace(/^www\./, '') + '/' + t.searchParams.get('idxno');
      for (const k of [...t.searchParams.keys()]) {
        if ((/^(utm_|fbclid|gclid|curpage|srch|ref$)/i.test(k)) || !t.searchParams.get(k)) t.searchParams.delete(k);
      }
      t.searchParams.sort();
      return t.hostname.replace(/^www\./, '') + t.pathname.replace(/\/+$/, '') + t.search;
    } catch (e) { return ''; }
  }

  function similarity(a, b) {
    const na = norm(a), nb = norm(b);
    if (Math.min(na.length, nb.length) < 6) return 0;
    if (na.includes(nb) || nb.includes(na)) return 1;
    const grams = (s) => new Set([...s].slice(1).map((_, i) => s.slice(i, i + 2)));
    const ga = grams(na), gb = grams(nb);
    return (2 * [...ga].filter((g) => gb.has(g)).length) / (ga.size + gb.size);
  }

  function dupCandidates(issue, issues) {
    const key = urlKey(issue.url);
    return issues.filter((t) => t.id !== issue.id).map((t) => {
      const reason =
        key && key === urlKey(t.url) ? '링크 일치' :
        norm(issue.title) && norm(issue.title) === norm(t.title) ? '제목 일치' :
        similarity(issue.title, t.title) >= 0.55 ? '유사 제목' :
        similarity(issue.summary, t.summary) >= 0.52 ? '유사 요약' : '';
      return { x: t, reason };
    }).filter((c) => c.reason);
  }

  /* 초안 본문 만들기 (원본 Fe) */
  function buildDraftBody(issues, customerMode) {
    if (customerMode) return issues.map((e) => String(e.customer || '').trim() || '[고객용 문구 작성 필요]').join('\n\n');
    return issues.map((e) => [
      e.title,
      e.summary,
      e.effective && '적용 시점 · ' + e.effective,
      e.tip && '영업 활용 · ' + e.tip,
      e.message && '현장 전달 · ' + e.message,
      '출처 · ' + e.source + ' (' + dot(e.date) + ') ' + e.url
    ].filter(Boolean).join('\n')).join('\n\n');
  }
  function draftPlain(d) { return d.title + '\n\n' + d.body; }

  /* ---------- 상태 ---------- */
  let BASE = null;            // ./data/notes.json (또는 내장 시드)
  let S = null;               // 현재 작업 상태 {issues, drafts, pins, version, lastScan}
  let hasLocal = false;
  let localSavedAt = 0;
  let sourceMode = '';
  let remoteNewer = null;
  let loadError = '';

  const ui = {
    tab: 0, topic: -1, query: '', line: '', source: '', from: '', to: '',
    sort: '최신순', cards: false, selected: new Set(),
    modal: null, modalId: null, mobileNav: false, draftMonth: '', modalError: ''
  };

  let editForm = null, dupAck = false;
  let editUI = { feedback: null, saveBtn: null };
  let draft = null, draftRefsOpen = false, draftTitleInput = null;
  let pickQuery = '', pinsDraft = [], pickListEl = null;
  let rangeDraft = ['', ''];
  let filtersClear = null;

  let dlg = null, toastEl = null, importInput = null, toastTimer = 0;

  /* ---------- 데이터 검증·정규화 ---------- */
  function isNotesShape(o) { return !!o && typeof o === 'object' && Array.isArray(o.issues); }

  function normalizeIssue(raw) {
    const e = raw && typeof raw === 'object' ? raw : {};
    const out = { ...DEFAULT_ISSUE };
    for (const k of Object.keys(DEFAULT_ISSUE)) if (e[k] !== undefined && e[k] !== null) out[k] = e[k];
    out.id = String(e.id || uuid());
    out.version = Number(e.version || 0) || 0;
    const t = Number(e.topic);
    out.topic = Number.isFinite(t) && t >= 0 && t < TOPICS.length ? Math.floor(t) : 9;
    out.lines = Array.isArray(e.lines) ? e.lines.map(String).filter(Boolean) : [];
    out.star = !!out.star;
    for (const k of ['title', 'summary', 'source', 'kind', 'url', 'effective', 'tip', 'message', 'customer', 'date']) out[k] = String(out[k] == null ? '' : out[k]);
    if (!KINDS.includes(out.kind)) out.kind = KINDS[0];
    return out;
  }

  function normalizeState(o) {
    const issues = (o.issues || []).map(normalizeIssue);
    const ids = new Set(issues.map((i) => i.id));
    const drafts = (o.drafts || []).filter((d) => d && typeof d === 'object').map((d, i) => ({
      id: String(d.id || ('draft-' + i)),
      version: Number(d.version || 0) || 0,
      title: String(d.title || ''),
      mode: MODES.includes(d.mode) ? d.mode : MODES[0],
      month: String(d.month || MONTHS[0]),
      refs: Array.isArray(d.refs) ? d.refs.map(String) : [],
      body: String(d.body || '')
    }));
    const pins = (o.pins || []).map(String).filter((id) => ids.has(id)).slice(0, 3);
    return { issues, drafts, pins, version: Number(o.version || 0) || 0, lastScan: Number(o.lastScan || 0) || 0 };
  }

  function readLocal() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      const st = (o && o.state && isNotesShape(o.state)) ? o.state : o;
      if (!isNotesShape(st)) return null;
      return { state: normalizeState(st), savedAt: Number(o.savedAt || 0) };
    } catch (e) { return null; }
  }

  function saveLocal() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ app: 'issue-note-archive', formatVersion: 1, savedAt: Date.now(), state: S }));
      hasLocal = true;
      localSavedAt = Date.now();
    } catch (e) {
      toast('브라우저 저장 공간을 사용할 수 없습니다. JSON 내보내기로 백업해 주세요.');
    }
    refreshAside();
  }

  function computeRemoteNewer() {
    if (!BASE || !S || !hasLocal) { remoteNewer = null; return; }
    const newOnes = BASE.issues.filter((b) => !S.issues.some((l) => l.id === b.id));
    const changed = BASE.issues.filter((b) => {
      const l = S.issues.find((x) => x.id === b.id);
      return l && Number(b.version || 0) > Number(l.version || 0);
    });
    remoteNewer = (newOnes.length + changed.length) ? { count: newOnes.length + changed.length } : null;
  }

  function applyRemote() {
    if (!BASE) return;
    if (hasLocal && !confirm('브라우저에 저장한 수정 내용을 data/notes.json의 최신 자료로 바꿀까요?')) return;
    S = clone(BASE);
    remoteNewer = null;
    ui.selected = new Set([...ui.selected].filter((id) => S.issues.some((x) => x.id === id)));
    saveLocal();
    renderAll();
    toast('최신 자료를 불러왔습니다.');
  }

  /* ---------- 조회 도우미 ---------- */
  function findIssue(id) { return S ? S.issues.find((x) => x.id === id) : null; }
  function selectedIssues() { return [...ui.selected].map(findIssue).filter(Boolean); }
  function selectedByIds(ids) { return (ids || []).map(findIssue).filter(Boolean); }
  function pinnedIssues() { return (S ? S.pins : []).map(findIssue).filter(Boolean); }
  function sources() { return uniqueSorted(S.issues.map((e) => e.source).filter(Boolean)); }
  function allLines() { return uniqueSorted(S.issues.flatMap((e) => e.lines || [])); }
  function filtersActive() { return !!(ui.query || ui.line || ui.source || ui.from || ui.to || ui.topic !== -1); }
  function clearFilters() { ui.query = ''; ui.line = ''; ui.source = ''; ui.from = ''; ui.to = ''; ui.topic = -1; }

  function visibleIssues() {
    return S.issues.filter((e) =>
      (ui.tab !== 1 || e.star) &&
      (ui.topic < 0 || e.topic === ui.topic) &&
      (!ui.line || e.lines.includes(ui.line)) &&
      (!ui.source || e.source === ui.source) &&
      e.date >= ui.from &&
      (!ui.to || e.date <= ui.to) &&
      matches(e, ui.query)
    ).sort((a, b) => {
      if (ui.sort === '제목순') return a.title.localeCompare(b.title, 'ko');
      if (ui.sort === '수정순') return (b.version - a.version) || b.date.localeCompare(a.date);
      return (ui.sort === '최신순' ? -1 : 1) * a.date.localeCompare(b.date);
    });
  }

  /* ---------- 토스트 ---------- */
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2700);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast('클립보드에 복사했습니다.')).catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove();
      if (ok) { toast('클립보드에 복사했습니다.'); return; }
    } catch (e) { /* 아래 prompt로 */ }
    window.prompt('아래 내용을 선택해 복사해 주세요.', text);
  }

  function downloadTxt(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }));
    a.download = String(name || 'draft').replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function exportJSON() {
    if (!S) return;
    const payload = { app: 'issue-note-archive', exportedAt: new Date().toISOString(), ...clone(S) };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }));
    a.download = 'issue-note-archive-' + stampKST() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('JSON 파일로 내보냈습니다.');
  }

  function importJSON(text) {
    try {
      const o = JSON.parse(text);
      const st = (o && o.state && isNotesShape(o.state)) ? o.state : o;
      if (!isNotesShape(st)) throw new Error('shape');
      S = normalizeState(st);
      remoteNewer = null;
      ui.selected = new Set([...ui.selected].filter((id) => S.issues.some((x) => x.id === id)));
      saveLocal();
      renderAll();
      toast('JSON 자료를 불러왔습니다 · 이슈 ' + S.issues.length + '건');
    } catch (e) {
      toast('JSON 파일을 읽을 수 없습니다.');
    }
  }

  function handleImportFile(ev) {
    const file = ev.target.files && ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importJSON(String(reader.result || ''));
    reader.onerror = () => toast('파일을 읽지 못했습니다.');
    reader.readAsText(file, 'utf-8');
  }

  function resetLocal() {
    if (!hasLocal) { toast('되돌릴 브라우저 저장 내용이 없습니다.'); return; }
    if (!confirm('브라우저에 저장한 내용을 지우고 data/notes.json 기준으로 되돌릴까요?')) return;
    try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
    hasLocal = false; localSavedAt = 0;
    S = clone(BASE);
    remoteNewer = null;
    ui.selected = new Set([...ui.selected].filter((id) => S.issues.some((x) => x.id === id)));
    renderAll();
    toast('data/notes.json 기준으로 되돌렸습니다.');
  }

  /* ---------- 조각 UI ---------- */
  function starBtn(e) {
    return el('button', {
      type: 'button', disabled: !S,
      title: e.star ? '북마크 해제' : '북마크 추가',
      'aria-label': e.title + ' 북마크',
      'aria-pressed': String(!!e.star),
      class: 'icon star ' + (e.star ? 'on' : ''),
      on: { click: (ev) => { ev.stopPropagation(); toggleStar(e); } }
    }, svgEl('bookmark', 19, '', { fill: e.star ? 'currentColor' : 'none' }));
  }

  function sourceLink(e) {
    if (e.url) {
      return el('a', {
        target: '_blank', rel: 'noopener noreferrer', href: e.url,
        on: { click: (ev) => ev.stopPropagation() }
      }, e.source, ' ', svgEl('external-link', 14));
    }
    return el('span', { text: e.source });
  }

  function selectBox(label, value, list, all, update) {
    const sel = el('select', { 'aria-label': label, on: { change: (ev) => update(ev.target.value) } },
      all ? el('option', { value: '', text: label }) : null,
      ...list.map((x) => el('option', { value: x, text: x })));
    sel.value = value == null ? '' : value;
    if (sel.selectedIndex < 0 && sel.options.length) sel.selectedIndex = 0;
    return el('div', { class: 'select' }, sel, svgEl('chevron-down', 16));
  }

  function buildBlank(message, caption, action) {
    return el('div', { class: 'blank' }, svgEl('clipboard-list', 38), el('h3', { text: message }), el('button', { class: 'btn', type: 'button', on: { click: action }, text: caption }));
  }

  function errorWarning() {
    return el('div', { class: 'warning', role: 'alert', text: ui.modalError });
  }

  /* ---------- 사이드바 ---------- */
  function buildAside() {
    const aside = el('aside', { class: ui.mobileNav ? 'open' : '' });
    aside.append(el('button', { class: 'brand', type: 'button', on: { click: () => goHome(0) } }, el('img', { src: './assets/favicon.svg', alt: '' }), '이슈노트'));

    const nav = el('div', { class: 'sidenav' });
    TABS.forEach((name, t) => {
      nav.append(el('button', {
        type: 'button', class: (ui.tab === t && ui.topic < 0) ? 'active' : '',
        on: { click: () => goHome(t) }
      }, svgEl(TAB_ICONS[t]), name, t === 2 && ui.selected.size > 0 ? el('small', { text: String(ui.selected.size) }) : null));
    });
    nav.append(el('div', { class: 'divider' }));
    nav.append(el('div', { class: 'sideLabel', text: '주제별 분류' }));
    TOPICS.forEach((name, t) => {
      const n = S ? S.issues.filter((e) => e.topic === t).length : 0;
      if (t === 9 && !n) return;
      nav.append(el('button', {
        type: 'button', class: 'category t' + t + (ui.topic === t ? ' active' : ''),
        on: { click: () => goHome(0, t) }
      }, el('span'), name, el('small', { text: String(n) })));
    });
    aside.append(nav);

    const foot = el('div', { class: 'sideFoot' });
    if (S && S.lastScan) foot.append(el('small', { style: 'display:block;padding:0 4px 6px;font-size:0.8rem', text: '최근 확인 · ' + fmtKST(S.lastScan) + ' KST' }));
    if (hasLocal) foot.append(el('small', { class: 'localNote', text: '로컬 저장 · ' + fmtKST(localSavedAt) + ' KST' }));
    const guideBtn = el('button', { type: 'button', on: { click: () => { ui.mobileNav = false; openModal('help'); } } }, svgEl('circle-question-mark', 18), '이용 가이드');
    const tools = el('div', { class: 'sideTools' },
      el('button', { type: 'button', 'aria-label': 'JSON 내보내기', title: 'JSON 내보내기 — 현재 자료를 파일로 백업', on: { click: exportJSON } }, svgEl('download', 15)),
      el('button', { type: 'button', 'aria-label': 'JSON 불러오기', title: 'JSON 불러오기 — 내보낸 파일 복원', on: { click: () => importInput.click() } }, svgEl('upload', 15)),
      el('button', { type: 'button', 'aria-label': '초기화', title: '초기화 — 브라우저 저장 내용을 지우고 data/notes.json 기준으로 되돌리기', on: { click: resetLocal } }, svgEl('rotate-ccw', 15))
    );
    foot.append(el('div', { class: 'sideRow' }, guideBtn, tools));
    foot.append(el('section', {},
      el('div', { class: 'avatar' }, svgEl('building-2', 20)),
      el('div', {}, el('b', { text: '상품전략연구소' }), el('small', { text: '인카금융서비스' }))));
    aside.append(foot);
    return aside;
  }

  function refreshAside() {
    const old = document.querySelector('#app > aside');
    if (old) old.replaceWith(buildAside());
  }

  /* ---------- 메인 ---------- */
  function buildMobileHead() {
    return el('div', { class: 'mobileHead' },
      el('button', { class: 'icon', type: 'button', 'aria-label': '메뉴 열기', on: { click: () => { ui.mobileNav = true; renderAll(); } } }, svgEl('menu')),
      el('button', { class: 'brand', type: 'button', on: { click: () => goHome(0) } }, el('img', { src: './assets/favicon.svg', alt: '' }), '이슈노트'));
  }

  function buildTop() {
    const title = ui.tab === 0 ? '보험이슈 아카이브' : TABS[ui.tab];
    return el('header', { class: 'top' },
      el('div', { class: 'heading' },
        el('h1', { text: title }),
        el('span', { class: 'period' }, svgEl('calendar-days', 16), '2027년 상반기')),
      el('button', {
        class: 'btn primary', type: 'button', disabled: !S,
        on: { click: () => { if (ui.tab === 3) newDraft(selectedIssues()); else openEdit(null); } }
      }, svgEl('plus', 19), ui.tab === 3 ? '새 콘텐츠' : '이슈 추가'));
  }

  function buildMain() {
    const main = el('main');
    main.append(buildMobileHead());
    main.append(buildTop());

    if (loadError) {
      main.append(el('div', { class: 'warning banner', role: 'alert' },
        loadError + ' ',
        !S ? el('button', { type: 'button', on: { click: () => location.reload() }, text: '다시 불러오기' }) : null));
    }
    if (remoteNewer) {
      main.append(el('div', { class: 'warning banner', role: 'alert' },
        'data/notes.json에 새 자료 ' + remoteNewer.count + '건이 있습니다. ',
        el('button', { type: 'button', on: { click: applyRemote }, text: '최신 자료 불러오기' }), ' ',
        el('button', { type: 'button', on: { click: () => { remoteNewer = null; renderMain(); } }, text: '닫기' })));
    }

    const body = el('div', { class: 'viewBody' });
    if (!S) {
      body.append(buildBlank('저장 자료를 불러오지 못했습니다.', '다시 불러오기', () => location.reload()));
    } else if (ui.tab < 2) {
      const spotWrap = el('div', { id: 'spotWrap' });
      if (ui.tab === 0 && !filtersActive()) spotWrap.append(...buildSpotNodes());
      body.append(spotWrap, buildFilters(), buildResults());
    } else if (ui.tab === 2) {
      body.append(...buildCompare());
    } else {
      body.append(...buildContentTab());
    }
    main.append(body);
    return main;
  }

  function renderMain() {
    const old = document.querySelector('#app > main');
    const fresh = buildMain();
    if (old) old.replaceWith(fresh);
    else document.getElementById('app').append(fresh);
  }

  function renderAll() {
    const root = document.getElementById('app');
    root.replaceChildren();
    if (ui.mobileNav) root.append(el('div', { class: 'cover', on: { click: () => { ui.mobileNav = false; renderAll(); } } }));
    root.append(buildAside(), buildMain());
    renderModal();
  }

  function goHome(tab, topic) {
    const t = topic === undefined ? -1 : topic;
    ui.tab = tab;
    clearFilters();
    ui.topic = t;
    ui.mobileNav = false;
    window.scrollTo(0, 0);
    renderAll();
  }

  /* ---------- 주요 이슈 ---------- */
  function buildSpotNodes() {
    const pins = pinnedIssues();
    const header = el('header', {},
      el('h2', {}, svgEl('pin', 19, 'pin'), '주요 이슈'),
      el('button', { class: 'muted', type: 'button', on: { click: openPins } }, svgEl('sliders-horizontal', 16), '편집'));
    let content;
    if (pins.length) {
      content = el('div', { class: 'cards' }, ...pins.map((e) => {
        const n = [4, 5, 8].includes(e.topic) ? 0 : [2, 7, 6].includes(e.topic) ? 2 : 1;
        return el('button', { class: 'feature f' + n, type: 'button', on: { click: () => openDetail(e.id) } },
          el('span', { text: SHORT[e.topic] }),
          el('strong', { text: e.title }),
          el('small', {}, e.source + ' ', el('i'), ' ', dot(e.date)),
          el('img', { src: './assets/' + ['health', 'policy', 'rate'][n] + '.png', alt: '' }));
      }));
    } else {
      content = el('button', { class: 'btn', type: 'button', on: { click: openPins }, text: '주요 이슈 선택' });
    }
    return [el('section', { class: 'spot' }, header, content)];
  }

  function updateSpot() {
    const w = document.getElementById('spotWrap');
    if (!w) return;
    w.replaceChildren();
    if (ui.tab === 0 && !filtersActive()) w.append(...buildSpotNodes());
  }

  /* ---------- 필터 ---------- */
  function buildFilters() {
    const clearBtn = el('button', {
      class: 'icon clearq', type: 'button', 'aria-label': '검색어 지우기', hidden: !ui.query,
      on: { click: () => { ui.query = ''; renderMain(); } }
    }, svgEl('x', 17));
    const search = el('div', { class: 'search' },
      svgEl('search', 21),
      el('input', {
        placeholder: '제목, 핵심 요약, 키워드 검색', 'aria-label': '이슈 검색', value: ui.query,
        on: {
          input: (ev) => {
            ui.query = ev.target.value;
            clearBtn.hidden = !ui.query;
            if (filtersClear) filtersClear.hidden = !filtersActive();
            updateSpot();
            refreshResults();
          }
        }
      }),
      clearBtn);

    const lineSel = selectBox('보험종목', ui.line, allLines(), true, (v) => { ui.line = v; renderMain(); });
    const sourceSel = selectBox('출처', ui.source, sources(), true, (v) => { ui.source = v; renderMain(); });
    const dateBtn = el('button', {
      class: 'btn date ' + (ui.from || ui.to ? 'chosen' : ''), type: 'button', on: { click: openRange }
    }, svgEl('calendar-days', 17), (ui.from || ui.to) ? ((dot(ui.from) || '처음') + ' ~ ' + (dot(ui.to) || '현재')) : '기간 설정', svgEl('chevron-down', 16));

    filtersClear = el('button', {
      class: 'btn clear', type: 'button', 'aria-label': '필터 초기화', title: '필터 초기화', hidden: !filtersActive(),
      on: { click: () => { clearFilters(); renderMain(); } }
    }, svgEl('rotate-ccw', 18));
    return el('div', { class: 'filters' }, search, lineSel, sourceSel, dateBtn, filtersClear);
  }

  /* ---------- 목록/카드 ---------- */
  function buildListTools(count) {
    const label = ui.topic >= 0 ? TOPICS[ui.topic] : ui.tab === 1 ? '북마크한 이슈' : filtersActive() ? '검색 결과' : '전체 이슈';
    return el('header', { class: 'listTools' },
      el('h2', {}, label + ' ', el('b', { text: String(count) })),
      el('div', { class: 'row' },
        el('div', { class: 'sort' },
          svgEl('arrow-down-wide-narrow', 17),
          selectBox('정렬', ui.sort, SORTS, false, (v) => { ui.sort = v; refreshResults(); })),
        el('div', { class: 'switch' },
          el('button', { type: 'button', 'aria-label': '목록 보기', class: ui.cards ? '' : 'active', on: { click: () => { ui.cards = false; refreshResults(); } } }, svgEl('list')),
          el('button', { type: 'button', 'aria-label': '카드 보기', class: ui.cards ? 'active' : '', on: { click: () => { ui.cards = true; refreshResults(); } } }, svgEl('layout-grid')))));
  }

  function buildEntry(e) {
    return el('div', { class: 'tr entry ' + (ui.selected.has(e.id) ? 'selected' : ''), on: { click: () => openDetail(e.id) } },
      el('input', {
        type: 'checkbox', 'aria-label': e.title + ' 선택', checked: ui.selected.has(e.id),
        on: {
          click: (ev) => ev.stopPropagation(),
          change: (ev) => { ev.stopPropagation(); toggleSelect(e.id); }
        }
      }),
      el('div', { class: 'topic' }, el('span', { class: 'tag t' + e.topic, text: SHORT[e.topic] })),
      el('div', { class: 'name' },
        el('button', { type: 'button', on: { click: (ev) => { ev.stopPropagation(); openDetail(e.id); } }, text: e.title }),
        el('p', { text: e.summary })),
      el('div', { class: 'line', title: (e.lines || []).join(', ') }, (e.lines && e.lines[0]) || '—', (e.lines && e.lines.length > 1) ? el('small', { text: ' +' + (e.lines.length - 1) }) : null),
      el('div', { class: 'src', text: e.source }),
      el('time', { text: dot(e.date) }),
      starBtn(e));
  }

  function buildTable(q) {
    const allSel = q.length > 0 && q.every((e) => ui.selected.has(e.id));
    const head = el('div', { class: 'tr th' },
      el('input', {
        type: 'checkbox', 'aria-label': '검색 결과 전체 선택', checked: allSel,
        on: { change: () => { if (allSel) q.forEach((e) => ui.selected.delete(e.id)); else q.forEach((e) => ui.selected.add(e.id)); afterSelectionChange(); } }
      }),
      el('div', { text: '주제' }),
      el('div', { text: '이슈 제목' }),
      el('div', { class: 'line', text: '보험종목' }),
      el('div', { text: '출처' }),
      el('div', { text: '발표일' }),
      el('div'));
    return el('div', { class: 'table' }, head, ...q.map(buildEntry));
  }

  function buildTiles(q) {
    return el('div', { class: 'tiles' }, ...q.map(buildEntry));
  }

  function buildTray() {
    return el('div', { class: 'tray' },
      el('button', { type: 'button', 'aria-label': '선택 해제', on: { click: () => { ui.selected.clear(); afterSelectionChange(); } } }, svgEl('x', 17)),
      el('b', { text: ui.selected.size + '건 선택' }),
      el('div'),
      el('button', { type: 'button', on: { click: () => goHome(2) } }, svgEl('columns-2', 17), '이슈 비교'),
      el('button', { type: 'button', on: { click: () => newDraft(selectedIssues()) } }, svgEl('files', 17), '콘텐츠 제작'));
  }

  function buildResults() {
    const q = visibleIssues();
    const wrap = el('div', { id: 'results' });
    wrap.append(buildListTools(q.length));
    if (q.length) wrap.append(ui.cards ? buildTiles(q) : buildTable(q));
    else {
      const K = filtersActive();
      wrap.append(buildBlank(
        K ? '조건에 맞는 이슈가 없습니다.' : ui.tab === 1 ? '북마크 아이콘으로 이슈를 저장해 보세요.' : '등록한 이슈가 없습니다.',
        K ? '필터 초기화' : '전체 이슈 보기',
        () => { if (K) { clearFilters(); renderMain(); } else { goHome(0); } }));
    }
    if (ui.selected.size > 0) wrap.append(buildTray());
    return wrap;
  }

  function refreshResults() {
    const old = document.getElementById('results');
    if (!old) return;
    old.replaceWith(buildResults());
  }

  /* ---------- 선택 상태 ---------- */
  function toggleSelect(id) {
    if (ui.selected.has(id)) ui.selected.delete(id); else ui.selected.add(id);
    afterSelectionChange();
  }

  function afterSelectionChange() {
    refreshAside();
    if (ui.tab === 2) renderMain();
    else refreshResults();
    if (ui.modal === 'detail') renderModal();
  }

  /* ---------- 북마크 ---------- */
  function toggleStar(issue) {
    const cur = findIssue(issue.id);
    if (!cur) return;
    const updated = { ...cur, star: !cur.star, version: Date.now() };
    S.issues = S.issues.map((x) => (x.id === cur.id ? updated : x));
    saveLocal();
    toast(cur.star ? '북마크를 해제했습니다.' : '북마크에 저장했습니다.');
    if (document.getElementById('results')) refreshResults();
    if (ui.modal === 'detail' && ui.modalId === cur.id) renderModal();
  }

  /* ---------- 이슈 비교 탭 ---------- */
  function buildCompare() {
    const W = selectedIssues();
    const tools = el('header', { class: 'listTools' },
      el('h2', {}, '선택한 이슈 ', el('b', { text: String(W.length) })),
      el('div', { class: 'row' },
        el('button', { class: 'btn', type: 'button', on: { click: openPick } }, svgEl('plus', 16), '비교 대상 선택'),
        W.length ? el('button', { class: 'btn primary', type: 'button', on: { click: () => newDraft(W) }, text: '콘텐츠 제작' }) : null));
    const out = [tools];
    if (W.length < 2) {
      out.push(buildBlank('비교할 이슈를 2건 이상 선택해 주세요.', '이슈 선택', openPick));
    }
    if (W.length) {
      const cell = (e, t) => {
        if (t === 0) return el('span', { class: 'tag t' + e.topic, text: SHORT[e.topic] });
        if (t === 1) return e.summary;
        if (t === 2) return sourceLink(e);
        if (t === 3) return dot(e.date);
        if (t === 4) return e.effective;
        if (t === 5) return (e.lines || []).join(' · ');
        if (t === 6) return e.tip;
        if (t === 7) return e.message;
        return '';
      };
      const table = el('table', {},
        el('thead', {}, el('tr', {},
          el('th', {}, el('button', { type: 'button', on: { click: () => { ui.selected.clear(); afterSelectionChange(); } }, text: '전체 해제' })),
          ...W.map((e) => el('th', {},
            el('button', { class: 'icon', type: 'button', 'aria-label': '비교 제외', on: { click: () => toggleSelect(e.id) } }, svgEl('x', 16)),
            el('button', { type: 'button', on: { click: () => openDetail(e.id) }, text: e.title }))))),
        el('tbody', {}, ...ROWS.map((label, t) => el('tr', {},
          el('th', { text: label }),
          ...W.map((e) => {
            const v = cell(e, t);
            return el('td', {}, (v === '' || v === null || v === undefined || v === false) ? '—' : v);
          })))));
      out.push(el('div', { class: 'comparison' }, table));
    }
    return out;
  }

  /* ---------- 콘텐츠 제작 탭 ---------- */
  function buildContentTab() {
    const out = [];
    const tabs = el('div', { class: 'tabs' });
    ['', ...MONTHS].forEach((m) => {
      tabs.append(el('button', {
        type: 'button', class: ui.draftMonth === m ? 'active' : '', text: m ? Number(m.slice(-2)) + '월' : '전체',
        on: { click: () => { ui.draftMonth = m; renderMain(); } }
      }));
    });
    out.push(tabs);

    out.push(el('div', { class: 'modes' }, ...MODES.map((m, t) => el('button', {
      class: 'mode f' + t, type: 'button', on: { click: () => newDraft(selectedIssues(), m, ui.draftMonth || MONTHS[0]) }
    }, t ? svgEl('file-text') : svgEl('book-open'), el('b', { text: m }),
      el('p', { text: t ? '고객 안내 문구를 모아 심의 전 초안 작성' : '핵심 요약과 FA 전달 문구를 월별로 정리' }),
      svgEl('plus', 20)))));

    out.push(el('h2', { text: '저장한 콘텐츠' }));
    const list = S.drafts.filter((d) => !ui.draftMonth || d.month === ui.draftMonth);
    list.forEach((d) => {
      out.push(el('button', { class: 'draftRow', type: 'button', on: { click: () => openDraft(d) } },
        svgEl('file-text'),
        el('div', {}, el('small', { text: dot(d.month) + ' · ' + d.mode + ' · 자료 ' + d.refs.length + '건' }), el('h3', { text: d.title })),
        svgEl('chevron-right')));
    });
    if (!list.length) out.push(buildBlank('저장된 콘텐츠가 없습니다.', '첫 초안 작성', () => newDraft(selectedIssues())));
    return out;
  }

  /* ---------- 모달 공통 ---------- */
  function renderModal() {
    if (!ui.modal) {
      if (dlg && dlg.open) dlg.close();
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const spec = buildModalSpec();
    dlg.className = spec.size || '';
    dlg.replaceChildren(el('div', { class: 'dialog' },
      el('header', {}, el('h2', { text: spec.title }),
        el('button', { class: 'icon', type: 'button', 'aria-label': '닫기', on: { click: () => closeModal() } }, svgEl('x'))),
      ...spec.body));
    if (!dlg.open) {
      try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
    }
  }

  function closeModal(force) {
    if (!ui.modal) return;
    if (!force && (ui.modal === 'edit' || ui.modal === 'draft') && ui.dirty) {
      if (!confirm('저장하지 않은 변경 내용을 버릴까요?')) return;
    }
    if (dlg && dlg.open) dlg.close();
    ui.modal = null; ui.modalId = null; ui.modalError = ''; ui.dirty = false;
    document.body.style.overflow = '';
  }

  function openModal(kind) {
    ui.modal = kind; ui.modalError = ''; ui.dirty = false;
    renderModal();
  }
  function openDetail(id) { ui.modalId = id; openModal('detail'); }
  function openPins() { pinsDraft = [...S.pins]; pickQuery = ''; openModal('pins'); }
  function openPick() { pickQuery = ''; openModal('pick'); }
  function openRange() { rangeDraft = [ui.from, ui.to]; openModal('range'); }

  function openEdit(issue) {
    editForm = issue ? clone(issue) : { ...DEFAULT_ISSUE, date: todayKST(), topic: ui.topic >= 0 ? ui.topic : 9 };
    dupAck = false;
    ui.modalId = issue ? issue.id : null;
    openModal('edit');
  }

  function openDraft(d) {
    draft = clone(d);
    draftRefsOpen = false;
    ui.modalId = d.id;
    openModal('draft');
  }

  function buildModalSpec() {
    switch (ui.modal) {
      case 'detail': return specDetail();
      case 'edit': return specEdit();
      case 'draft': return specDraft();
      case 'pins': case 'pick': return specPickPins();
      case 'range': return specRange();
      case 'help': return specHelp();
      default: return { title: '', body: [] };
    }
  }

  /* ---------- 상세 ---------- */
  function specDetail() {
    const g = findIssue(ui.modalId);
    if (!g) return { title: '이슈 상세', body: [el('div', { class: 'content' }, el('p', { text: '이슈를 찾을 수 없습니다.' }))] };
    const content = el('div', { class: 'content detail' });
    if (ui.modalError) content.append(errorWarning());
    content.append(
      el('header', {},
        el('div', { class: 'row' },
          el('span', { class: 'tag t' + g.topic, text: SHORT[g.topic] }),
          el('small', { text: g.kind + (String(g.id).startsWith('auto-') ? ' · 자동 등록' : '') })),
        starBtn(g)),
      el('h2', { text: g.title }),
      el('div', { class: 'row wrap' }, sourceLink(g), el('small', { text: '발표일 ' + dot(g.date) })),
      el('section', { class: 'properties' },
        el('p', {}, el('b', { text: '주제' }), TOPICS[g.topic]),
        el('p', {}, el('b', { text: '보험종목' }), (g.lines || []).join(', ') || '—'),
        el('p', {}, el('b', { text: '적용 시점' }), g.effective || '미입력')));

    [['핵심 요약', g.summary], ['영업 활용 포인트', g.tip], ['현장 전달 문구', g.message], ['고객용 문구 초안', g.customer]].forEach(([label, value], t) => {
      if (!value) return;
      content.append(el('section', { class: 'block block' + t },
        el('header', {}, el('h3', { text: label }),
          el('button', { class: 'muted', type: 'button', on: { click: () => copyText(value) } }, svgEl('copy', 15), '복사')),
        el('p', { text: value })));
    });

    const footer = el('footer', {},
      el('button', { class: 'icon danger', type: 'button', 'aria-label': '이슈 삭제', disabled: !S, on: { click: () => deleteIssue(g) } }, svgEl('trash-2', 18)),
      el('span'),
      el('button', { class: 'btn', type: 'button', on: { click: () => openEdit(g) } }, svgEl('pencil', 15), '수정'),
      el('button', { class: 'btn', type: 'button', on: { click: () => toggleSelect(g.id) }, text: ui.selected.has(g.id) ? '선택 해제' : '비교 담기' }),
      el('button', { class: 'btn primary', type: 'button', on: { click: () => newDraft([g]) }, text: '콘텐츠 제작' }));
    return { title: '이슈 상세', body: [content, footer] };
  }

  /* ---------- 추가/수정 ---------- */
  function setEditField(k, v) {
    editForm[k] = v; ui.dirty = true;
    if (k === 'title' || k === 'url' || k === 'summary') refreshEditDup();
  }

  function refreshEditDup() {
    if (!editUI.feedback || !editForm) return;
    const F = editForm;
    const dups = dupCandidates(F, S.issues);
    const fb = editUI.feedback;
    fb.replaceChildren();
    if (dups.length) {
      fb.append(el('div', { class: 'warning' },
        el('b', { text: '중복 의심 자료 ' + dups.length + '건' }),
        el('div', { class: 'dup' }, ...dups.map(({ x, reason }) => el('details', {},
          el('summary', { text: reason + ' · ' + x.title }),
          sourceLink(x), ' ', dot(x.date),
          el('p', { text: x.summary })))),
        el('label', { class: 'row' },
          el('input', { type: 'checkbox', 'aria-label': '중복 확인', checked: dupAck, on: { change: () => { dupAck = !dupAck; refreshEditDup(); } } }),
          '기존 자료를 확인했고 별도 이슈로 저장합니다.')));
    } else if (F.title || F.url || F.summary) {
      fb.append(el('small', { class: 'ok' }, svgEl('circle-check', 15), '링크·제목·요약 기준 중복 후보 없음'));
    }
    if (editUI.saveBtn) editUI.saveBtn.disabled = dups.length > 0 && !dupAck;
  }

  function specEdit() {
    const F = editForm;
    const isNew = !F.id;
    editUI = { feedback: null, saveBtn: null };

    const titleIn = el('input', { type: 'text', required: true, maxLength: 180, value: F.title, placeholder: '이슈 제목을 입력하세요', on: { input: (ev) => setEditField('title', ev.target.value) } });
    const urlIn = el('input', { type: 'url', pattern: 'https?://.+', maxLength: 3000, value: F.url, placeholder: 'https://', on: { input: (ev) => setEditField('url', ev.target.value.trim()) } });
    const sourceIn = el('input', { type: 'text', list: 'sources', required: true, maxLength: 180, value: F.source, placeholder: '기관 또는 언론사', on: { input: (ev) => setEditField('source', ev.target.value) } });
    const dateIn = el('input', { type: 'date', required: true, value: F.date, on: { input: (ev) => setEditField('date', ev.target.value), change: (ev) => setEditField('date', ev.target.value) } });
    const effectiveIn = el('input', { type: 'text', maxLength: 180, value: F.effective, placeholder: '시행일, 예정 또는 미정', on: { input: (ev) => setEditField('effective', ev.target.value) } });

    const chips = el('div', { class: 'chips' }, ...LINES.map((l) => el('button', {
      type: 'button', 'aria-pressed': String(F.lines.includes(l)), text: l,
      on: { click: (ev) => {
        const on = !editForm.lines.includes(l);
        editForm.lines = on ? [...editForm.lines, l] : editForm.lines.filter((x) => x !== l);
        ev.currentTarget.setAttribute('aria-pressed', String(on));
        ui.dirty = true;
      } }
    })));

    const area = (key, label, ph, required) => el('label', {},
      label + (key === 'summary' ? ' *' : ''),
      el('textarea', { required: !!required, maxLength: 6000, rows: 3, placeholder: ph, value: F[key], on: { input: (ev) => setEditField(key, ev.target.value) } }));

    const content = el('div', { class: 'content' },
      el('label', {}, '제목 *', titleIn),
      el('label', {}, '출처 링크', urlIn),
      el('div', { class: 'two' },
        el('label', {}, '출처 *', sourceIn, el('datalist', { id: 'sources' }, ...sources().map((s) => el('option', { value: s })))),
        el('label', {}, '자료 유형', selectBox('자료 유형', F.kind, KINDS, false, (v) => setEditField('kind', v)))),
      el('div', { class: 'two' },
        el('label', {}, '발표일 *', dateIn),
        el('label', {}, '적용 시점', effectiveIn)),
      el('label', {}, '주제', selectBox('주제', TOPICS[F.topic], TOPICS, false, (v) => setEditField('topic', TOPICS.indexOf(v)))),
      el('section', {}, el('b', {}, '보험종목 * ', el('small', { text: '복수 선택 가능' })), chips),
      area('summary', '핵심 요약', '핵심 변경점과 근거를 입력하세요.', true),
      area('tip', '영업 활용 포인트', '상담 대상, 확인 사항, 활용 방법', false),
      area('message', '현장 전달 문구', 'FA에게 공유할 안내 문구', false),
      area('customer', '고객용 문구 초안', '고객이 이해하기 쉬운 표현으로 적어 주세요. 내부용 이슈는 비워 두세요.', false));

    editUI.feedback = el('div', { class: 'feedback' });
    editUI.saveBtn = el('button', { class: 'btn primary', type: 'submit', text: '저장하기' });

    const form = el('form', {
      on: {
        submit: (ev) => {
          ev.preventDefault();
          if (!F.lines.length) { toast('보험종목을 선택해 주세요.'); return; }
          const dups = dupCandidates(F, S.issues);
          if (dups.length && !dupAck) { toast('중복 여부를 먼저 확인해 주세요.'); return; }
          const id = F.id || uuid();
          const wasEdit = !!F.id;
          const saved = normalizeIssue({ ...F, id, version: Date.now() });
          S.issues = [saved, ...S.issues.filter((x) => x.id !== id)];
          ui.dirty = false;
          saveLocal();
          closeModal(true);
          goHome(0);
          toast(wasEdit ? '수정했습니다.' : '새 이슈를 저장했습니다.');
        }
      }
    }, content, editUI.feedback, el('footer', {},
      el('button', { type: 'button', class: 'btn', on: { click: () => closeModal() }, text: '취소' }),
      editUI.saveBtn));

    refreshEditDup();
    return { title: isNew ? '이슈 추가' : '이슈 수정', body: [form] };
  }

  function deleteIssue(g) {
    if (!confirm('“' + g.title + '”을 삭제할까요? 저장한 다른 초안의 본문은 유지됩니다.')) return;
    S.issues = S.issues.filter((x) => x.id !== g.id);
    S.pins = (S.pins || []).filter((x) => x !== g.id);
    ui.selected.delete(g.id);
    saveLocal();
    closeModal(true);
    renderAll();
    toast('삭제했습니다.');
  }

  /* ---------- 콘텐츠 초안 ---------- */
  function newDraft(issues, mode, month) {
    const m = mode || MODES[0];
    const mon = month || ui.draftMonth || MONTHS[0];
    if (issues.length > 50) { toast('한 번에 50건까지 작성할 수 있습니다.'); return; }
    const body = buildDraftBody(issues, m === MODES[1]);
    if (body.length > 55000) { toast('초안이 너무 깁니다. 자료 수를 줄여 주세요.'); return; }
    draft = { id: '', version: 0, title: '2027년 ' + Number(mon.slice(-2)) + '월 ' + m, mode: m, month: mon, refs: issues.map((e) => e.id), body };
    draftRefsOpen = false;
    ui.modalId = null;
    openModal('draft');
  }

  function updateDraftSelection(newRefs, newMode) {
    const L = draft;
    const curBody = buildDraftBody(selectedByIds(L.refs), L.mode === MODES[1]);
    if (L.body.trim() && L.body !== curBody && !confirm('선택한 자료로 본문을 다시 작성할까요? 편집한 본문은 교체됩니다.')) {
      renderModal();
      return;
    }
    const body = buildDraftBody(selectedByIds(newRefs), newMode === MODES[1]);
    if (body.length > 55000 || newRefs.length > 50) {
      toast('선택 자료를 줄여 주세요.');
      renderModal();
      return;
    }
    L.title = L.title.replace(L.mode, newMode);
    L.refs = newRefs;
    L.mode = newMode;
    L.body = body;
    ui.dirty = true;
    renderModal();
  }

  function deleteDraft(L) {
    if (!confirm('“' + L.title + '”을 삭제할까요? 저장한 다른 초안의 본문은 유지됩니다.')) return;
    S.drafts = S.drafts.filter((d) => d.id !== L.id);
    saveLocal();
    closeModal(true);
    renderAll();
    toast('삭제했습니다.');
  }

  function specDraft() {
    const L = draft;
    const content = el('div', { class: 'content' });
    if (ui.modalError) content.append(errorWarning());

    content.append(el('div', { class: 'tabs' }, ...MODES.map((m) => el('button', {
      type: 'button', class: L.mode === m ? 'active' : '', text: m,
      on: { click: () => { if (m !== L.mode) updateDraftSelection(L.refs, m); } }
    }))));

    draftTitleInput = el('input', { type: 'text', required: true, maxLength: 180, value: L.title, on: { input: (ev) => { L.title = ev.target.value; ui.dirty = true; } } });
    const monthSel = selectBox('발행 월', L.month, MONTHS, false, (v) => {
      L.month = v;
      L.title = L.title.replace(/^2027년 \d월/, '2027년 ' + Number(v.slice(-2)) + '월');
      if (draftTitleInput) draftTitleInput.value = L.title;
      ui.dirty = true;
    });
    content.append(el('div', { class: 'draftTitle' },
      el('label', {}, '발행 월', monthSel),
      el('label', {}, '제목', draftTitleInput)));

    content.append(el('details', {
      class: 'refs', open: draftRefsOpen,
      on: { toggle: (ev) => { draftRefsOpen = ev.currentTarget.open; } }
    },
      el('summary', { text: '원본 이슈 선택 · ' + L.refs.length + '건' }),
      el('div', { class: 'refList' }, ...S.issues.map((e) => el('label', { class: 'row' },
        el('input', {
          type: 'checkbox', 'aria-label': e.title, checked: L.refs.includes(e.id),
          on: { change: () => updateDraftSelection(toggleIn(L.refs, e.id), L.mode) }
        }),
        e.title, sourceLink(e))))));

    if (L.mode === MODES[1]) {
      content.append(el('div', { class: 'warning' }, svgEl('circle-alert', 16), ' 고객용 문구만 불러옵니다. 빈 문구를 채우고 배포 전 사실관계와 광고심의 여부를 확인하세요.'));
    }

    content.append(el('label', {}, '본문', el('textarea', {
      required: true, rows: 11, maxLength: 55000, value: L.body, placeholder: '이슈를 선택하거나 직접 초안을 작성하세요.',
      on: { input: (ev) => { L.body = ev.target.value; ui.dirty = true; } }
    })));
    content.append(el('small', { text: '저장된 본문은 원본 이슈가 수정되어도 유지됩니다.' }));

    const footer = el('footer', {},
      L.id ? el('button', { type: 'button', 'aria-label': '초안 삭제', class: 'icon danger', on: { click: () => deleteDraft(L) } }, svgEl('trash-2', 18)) : null,
      el('span'),
      el('button', { type: 'button', class: 'btn', on: { click: () => copyText(draftPlain(L)) } }, svgEl('copy', 16), '복사'),
      el('button', { type: 'button', class: 'btn', on: { click: () => downloadTxt(L.title, draftPlain(L)) } }, svgEl('download', 16), 'TXT'),
      el('button', { class: 'btn primary', type: 'submit', disabled: !S, text: '초안 저장' }));

    const form = el('form', {
      on: {
        submit: (ev) => {
          ev.preventDefault();
          const id = L.id || uuid();
          const item = { ...L, id, version: Date.now() };
          S.drafts = [item, ...S.drafts.filter((d) => d.id !== id)];
          ui.dirty = false;
          saveLocal();
          closeModal(true);
          ui.tab = 3; ui.topic = -1; ui.draftMonth = L.month;
          window.scrollTo(0, 0);
          renderAll();
          toast('초안을 저장했습니다.');
        }
      }
    }, content, footer);

    return { title: L.id ? '콘텐츠 수정' : '콘텐츠 제작', size: 'wide', body: [form] };
  }

  /* ---------- 주요 이슈 / 비교 대상 선택 ---------- */
  function pickRows() {
    const isPins = ui.modal === 'pins';
    const list = S.issues.filter((e) => matches(e, pickQuery));
    if (!list.length) return [el('p', { text: '검색 결과가 없습니다.' })];
    return list.map((e) => {
      const arr = isPins ? pinsDraft : [...ui.selected];
      const pressed = arr.includes(e.id);
      const mark = pressed ? (isPins ? String(pinsDraft.indexOf(e.id) + 1) : svgEl('check', 15)) : null;
      return el('button', { type: 'button', class: 'pickRow', 'aria-pressed': String(pressed), on: { click: () => pickClick(e) } },
        el('span', {}, mark), e.title);
    });
  }

  function refreshPickList() {
    if (pickListEl) pickListEl.replaceChildren(...pickRows());
  }

  function pickClick(e) {
    if (ui.modal === 'pins') {
      if (pinsDraft.includes(e.id)) pinsDraft = pinsDraft.filter((x) => x !== e.id);
      else {
        if (pinsDraft.length >= 3) { toast('먼저 기존 이슈를 해제해 주세요.'); return; }
        pinsDraft = [...pinsDraft, e.id];
      }
      refreshPickList();
    } else {
      if (ui.selected.has(e.id)) ui.selected.delete(e.id); else ui.selected.add(e.id);
      refreshAside();
      refreshPickList();
    }
  }

  function specPickPins() {
    const isPins = ui.modal === 'pins';
    const content = el('div', { class: 'content' });
    if (ui.modalError) content.append(errorWarning());
    content.append(
      el('p', { text: isPins ? '선택 순서대로 최대 3건을 상단에 표시합니다.' : '비교할 이슈를 2건 이상 선택해 주세요.' }),
      el('div', { class: 'search' }, svgEl('search', 19),
        el('input', { placeholder: '키워드 검색', value: pickQuery, on: { input: (ev) => { pickQuery = ev.target.value; refreshPickList(); } } })));
    pickListEl = el('div', {}, ...pickRows());
    content.append(pickListEl);

    const footer = el('footer', {}, el('button', {
      type: 'button', class: 'btn primary', disabled: !S,
      text: isPins ? '저장하기' : '선택 완료',
      on: { click: () => {
        if (isPins) { S.pins = [...pinsDraft]; saveLocal(); closeModal(true); renderAll(); }
        else { closeModal(true); renderAll(); }
      } }
    }));
    return { title: isPins ? '주요 이슈 편집' : '비교 대상 선택', body: [content, footer] };
  }

  /* ---------- 기간 설정 ---------- */
  function specRange() {
    const invalid = !!(rangeDraft[1] && rangeDraft[0] > rangeDraft[1]);
    let msgEl, applyBtn;
    const refresh = () => {
      const bad = !!(rangeDraft[1] && rangeDraft[0] > rangeDraft[1]);
      if (msgEl) msgEl.hidden = !bad;
      if (applyBtn) applyBtn.disabled = bad;
    };
    const presets = [['전체 기간', '', ''], ['2026년 12월', '2026-12-01', '2026-12-31'], ['2027년 상반기', '2027-01-01', '2027-06-30']];
    msgEl = el('p', { text: '시작일과 종료일을 확인해 주세요.', hidden: !invalid });
    const content = el('div', { class: 'content' },
      el('div', { class: 'row wrap' }, ...presets.map(([label, f, t]) => el('button', {
        type: 'button', class: 'btn', text: label,
        on: { click: () => { rangeDraft = [f, t]; renderModal(); } }
      }))),
      el('div', { class: 'two' },
        el('label', {}, '시작일', el('input', { type: 'date', value: rangeDraft[0], on: { change: (ev) => { rangeDraft[0] = ev.target.value; refresh(); }, input: (ev) => { rangeDraft[0] = ev.target.value; refresh(); } } })),
        el('label', {}, '종료일', el('input', { type: 'date', value: rangeDraft[1], on: { change: (ev) => { rangeDraft[1] = ev.target.value; refresh(); }, input: (ev) => { rangeDraft[1] = ev.target.value; refresh(); } } }))),
      msgEl);
    applyBtn = el('button', {
      type: 'button', class: 'btn primary', disabled: invalid, text: '적용하기',
      on: { click: () => { ui.from = rangeDraft[0]; ui.to = rangeDraft[1]; closeModal(true); renderMain(); } }
    });
    return { title: '발표일로 필터링', size: 'small', body: [content, el('footer', {}, applyBtn)] };
  }

  /* ---------- 이용 가이드 ---------- */
  function specHelp() {
    const sections = [
      ['자료 찾기', '2027년 상반기 업무에 참고할 2026년 발표 자료를 담았습니다. 기간 필터는 발표일에 적용됩니다. 적용 시점은 상세에서 확인하세요. 이 페이지는 GitHub Pages 정적 배포본으로 data/notes.json의 자료를 불러옵니다. 원본 ChatGPT 사이트는 매일 07시와 17시(한국시간)에 새 자료를 확인하며, 새로 수집된 자료는 data/notes.json을 갱신해 반영합니다. 이슈 추가에서 직접 등록할 수도 있습니다.'],
      ['중복 확인과 비교', '저장 전에 출처 링크와 제목·요약의 유사도를 확인합니다. 제목이 크게 다른 기사는 놓칠 수 있습니다. 목록의 체크박스를 선택하면 여러 자료를 비교할 수 있습니다.'],
      ['월별 콘텐츠 제작', '선택한 자료로 이달의 영업이슈 또는 고객용 초안을 만드세요. 고객용은 별도 작성한 문구만 가져옵니다. 내부 전달 문구와 활용 포인트는 연구소 업무를 위한 제안입니다. 배포 전 원문, 회사별 공문과 심의 필요 여부를 확인하세요.'],
      ['자료 보관', '이슈와 북마크, 주요 이슈 설정, 저장한 초안은 이 브라우저의 로컬 저장소(localStorage)에 보관됩니다. 다른 기기나 브라우저로 옮기려면 사이드바 하단의 JSON 내보내기 버튼(내려받기 아이콘)으로 파일을 저장한 뒤 불러오기 버튼(올리기 아이콘)으로 가져오세요. 원본 링크는 외부 사이트에서 열립니다.']
    ];
    const content = el('div', { class: 'content detail' });
    sections.forEach(([h, p]) => content.append(el('h3', { text: h }), el('p', { text: p })));
    return { title: '이슈노트 이용 가이드', size: 'small', body: [content] };
  }

  /* ---------- 시작 ---------- */
  async function boot() {
    dlg = document.getElementById('modal');
    toastEl = document.getElementById('toast');
    importInput = document.getElementById('import-file');

    dlg.addEventListener('cancel', (ev) => { ev.preventDefault(); closeModal(); });
    dlg.addEventListener('click', (ev) => { if (ev.target === dlg) closeModal(); });
    importInput.addEventListener('change', handleImportFile);
    window.addEventListener('storage', (ev) => {
      if (ev.key === STORE_KEY) {
        const l = readLocal();
        if (l) { S = l.state; hasLocal = true; localSavedAt = l.savedAt; computeRemoteNewer(); renderAll(); toast('다른 창의 변경 내용을 반영했습니다.'); }
      }
    });
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && ui.mobileNav) { ui.mobileNav = false; renderAll(); }
    });

    let fetched = null;
    try {
      const res = await fetch('./data/notes.json', { cache: 'no-store' });
      if (!res.ok) throw new Error('http ' + res.status);
      const json = await res.json();
      if (!isNotesShape(json)) throw new Error('shape');
      fetched = json;
      sourceMode = 'fetch';
    } catch (e) { /* 아래 내장 시드로 대체 */ }

    if (!fetched && isNotesShape(window.__ISSUE_NOTES__)) {
      fetched = clone(window.__ISSUE_NOTES__);
      sourceMode = 'seed';
    }

    if (!fetched) {
      loadError = '저장 자료를 불러오지 못했습니다. data/notes.json을 확인해 주세요.';
      S = null;
      renderAll();
      return;
    }

    BASE = normalizeState(fetched);
    const local = readLocal();
    if (local) {
      S = local.state;
      hasLocal = true;
      localSavedAt = local.savedAt || 0;
    } else {
      S = clone(BASE);
      hasLocal = false;
    }
    if (hasLocal) computeRemoteNewer();
    if (sourceMode === 'seed') loadError = 'data/notes.json을 불러오지 못해 페이지에 내장된 기본 자료로 표시합니다.';
    renderAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
