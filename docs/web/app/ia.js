/*
 * ia.js — v1.9 資訊架構：圍繞「刷題、複習、模考、衝刺」四大場景＋診斷＋資源＋設定
 * 原則：
 *  - 只動「入口與導覽」，所有作答一律走既有視圖（practice／mock／mistakes…）與既有 POST /api/answer，
 *    計分公式、SRS、能力權重、模擬配卷、每日佇列、recordAnswer() 形狀完全未動。
 *  - 衝刺、診斷頁只讀既有 GET API（question-priority、records/analysis、mistakes、diagnosis/*、weakness/top）。
 *  - 低頻與開發者工具（打包更新、驗證紀錄、來源稽核、虛擬題庫、自動駕駛、13 個統計模組）不刪程式，
 *    改收在「診斷 › 詳細報表」或「設定 › 進階工具（開關）」。
 * 需在 ui.js 與所有視圖模組之後載入，確保 window.VIEWS 已就緒。
 */
'use strict';
(function () {
  const T = window.T;
  const V = window.VIEWS = window.VIEWS || {};
  const esc = T.esc;

  /* ---------- 本機介面偏好（只存 localStorage，不寫學習紀錄） ---------- */
  const PREF_KEY = 'tle_ui_prefs_v19';
  function loadPrefs() { try { return Object.assign({ size: 'md', paper: false, dev: false }, JSON.parse(localStorage.getItem(PREF_KEY) || '{}')); } catch (e) { return { size: 'md', paper: false, dev: false }; } }
  function savePrefs(p) { try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) { /* 無痕或受限環境：只影響偏好保存 */ } }
  function applyPrefs(p) {
    const html = document.documentElement;
    if (p.size === 'lg' || p.size === 'xl') html.setAttribute('data-size', p.size); else html.removeAttribute('data-size');
    if (p.paper) html.setAttribute('data-paper', '1'); else html.removeAttribute('data-paper');
    if (p.dev) html.setAttribute('data-dev', '1'); else html.removeAttribute('data-dev');
    if (p.dark) html.setAttribute('data-dark', '1'); else html.removeAttribute('data-dark');
  }
  let PREFS = loadPrefs();
  applyPrefs(PREFS);

  /* ---------- SVG 圖示（取代 emoji，線條一致、隨文字色） ---------- */
  const P = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const ICON = {
    home: `<svg viewBox="0 0 24 24" ${P}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>`,
    practice: `<svg viewBox="0 0 24 24" ${P}><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>`,
    review: `<svg viewBox="0 0 24 24" ${P}><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4.5h4.5"/><path d="M12 8v4l3 2"/></svg>`,
    mock: `<svg viewBox="0 0 24 24" ${P}><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5h6v3H9z"/><path d="M8.5 12h7M8.5 16h4.5"/></svg>`,
    sprint: `<svg viewBox="0 0 24 24" ${P}><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>`,
    diag: `<svg viewBox="0 0 24 24" ${P}><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>`,
    book: `<svg viewBox="0 0 24 24" ${P}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`,
    x: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/></svg>`,
    target: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>`,
    word: `<svg viewBox="0 0 24 24" ${P}><path d="M4 19 9 5l5 14M5.8 14h6.4"/><path d="M15 12h5M17.5 9.5v5"/></svg>`,
    bulb: `<svg viewBox="0 0 24 24" ${P}><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>`,
    map: `<svg viewBox="0 0 24 24" ${P}><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="10" cy="18" r="2.5"/><path d="m8.2 7 7.5.6M16.5 10l-4.8 6M7 8.3l2.2 7.3"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" ${P}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
    flag: `<svg viewBox="0 0 24 24" ${P}><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" ${P}><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></svg>`
  };
  window.TLE_ICON = ICON;

  /* ---------- 小工具 ---------- */
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = x => Number.isFinite(Number(x)) ? (Number(x) * 100).toFixed(0) + '%' : '—';
  function tile(o) {
    const attrs = o.goto ? `data-goto="${esc(o.goto)}"${o.param ? ` data-param="${esc(o.param)}"` : ''}` : (o.id ? `id="${esc(o.id)}"` : '');
    return `<button class="v19-tile" ${attrs}${o.disabled ? ' disabled' : ''}>
      <span class="ico ${o.tone || ''}">${ICON[o.icon] || ICON.layers}</span>
      <b>${esc(o.title)}</b><span class="d">${o.desc}</span>${o.n ? `<span class="n">${o.n}</span>` : ''}
    </button>`;
  }
  function skeleton() { return '<div class="v19-skel"><i class="h"></i><i></i><i class="w60"></i><i></i></div>'; }
  const SUBJ = { practice: '領隊執業實務', law: '領隊執業法規', resources: '觀光資源概要', english: '外國語（英語）' };

  /* ================= 刷題 ================= */
  async function practiceHubRender(view) {
    view.innerHTML = skeleton();
    let dash = {}, mis = { items: [] };
    try { [dash, mis] = await Promise.all([T.api('GET', '/api/dashboard'), T.api('GET', '/api/mistakes')]); } catch (e) { /* 統計取得失敗不阻擋進入刷題 */ }
    const openWrong = (mis.items || []).filter(x => x.state !== 'graduated').length;
    view.innerHTML = `
      <section class="v19-hero">
        <h2>智慧刷題</h2>
        <p>新題與答錯題優先、答對題自動排後，跨考點交錯出題。答完立即看到正解、考點速懂、原文解析與法條依據。</p>
        <div class="row">
          <button class="btn" data-goto="practice" data-param="go:">開始刷題</button>
          <span style="opacity:.85">已答 ${dash.attempted ?? '—'} / ${dash.question_total ?? 690} 題</span>
        </div>
      </section>
      <div class="v19-label">分科練習（主題庫：113–115 年，共 690 題）</div>
      <div class="v19-grid">
        ${Object.entries(SUBJ).map(([k, n]) => tile({ goto: 'practice', param: 'go:' + k, icon: k === 'english' ? 'word' : k === 'law' ? 'flag' : k === 'resources' ? 'map' : 'practice', title: n, desc: '只出這一科，答對題排後' })).join('')}
      </div>
      <div class="v19-label">補強</div>
      <div class="v19-grid">
        ${tile({ goto: 'mistakes', icon: 'x', tone: 'red', title: '錯題本', desc: '集中重練答錯、尚未畢業的題', n: openWrong ? `待清 ${openWrong} 題` : '' })}
        ${tile({ goto: 'pacing', icon: 'review', title: '配速訓練', desc: '只練答題節奏，不計分、不寫紀錄' })}
        ${tile({ goto: 'wordbook', icon: 'word', title: '英語單詞本', desc: '題目中點詞收藏、翻卡與挖空練習' })}
        ${tile({ goto: 'past-exam', icon: 'book', title: '歷屆真題 111–112 年', desc: '主題庫之前兩年的官方考古題，依年度分卷練習' })}
        ${tile({ goto: 'memo-cards', icon: 'bulb', title: '背誦卡', desc: '把要硬背的題收成翻卡，先回想再對答案' })}
        ${tile({ goto: 'practice', icon: 'layers', title: '自訂條件', desc: '分科、AI 變體混合、導讀顯示位置' })}
      </div>`;
  }

  /* ================= 診斷：一頁看懂「離及格多遠、先補什麼」 ================= */
  // B9 後：僅保留 v1.9 對應的四張報表；其餘舊實驗室／舊診斷頁／舊匯出報告已移除（備份見 _dev/backup_old_reports）。
  const DETAIL_IDS = ['healthcheck', 'retention', 'weakplan', 'records'];
  const KEEP_REPORTS = [['healthcheck', '學習體檢總覽'], ['weakplan', '弱項補強清單'], ['retention', '記憶保留狀況'], ['records', '做題紀錄']];
  async function diagnoseRender(view) {
    view.innerHTML = skeleton();
    const safe = p => T.api('GET', p).catch(() => null);
    const [pp, recipe, blind, mis, dash, rec, scoring, teach] = await Promise.all([
      safe('/api/diagnosis/pass-probability'), safe('/api/diagnosis/weekly-recipe'),
      safe('/api/diagnosis/blind-spots'), safe('/api/mistakes'), safe('/api/dashboard'),
      safe('/api/records/analysis'), safe('/api/scoring'), safe('/api/teaching')
    ]);
    const honest = honestEstimate(rec, scoring);
    const lawChanged = ((teach && teach.currency) || []).slice().sort((x, y) => (y.status === 'changed') - (x.status === 'changed'));
    const subjects = (pp && pp.subjects) || [];
    const passP = pp && Number.isFinite(pp.pass_probability) ? pp.pass_probability : null;
    const ci = pp && pp.confidence_interval_95;
    const bind = pp && pp.failure_margins && pp.failure_margins.binding_constraint;
    const R = 46, C = 2 * Math.PI * R, fillPct = passP === null ? 0 : passP;
    const gauge = `<svg width="124" height="124" viewBox="0 0 110 110" role="img" aria-label="預估通過機率">
      <circle cx="55" cy="55" r="${R}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="10"/>
      <circle cx="55" cy="55" r="${R}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 55 55)" data-dash="${C * (1 - fillPct)}" style="transition:stroke-dashoffset 900ms cubic-bezier(.2,.8,.2,1)"/>
      <text x="55" y="61" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${passP === null ? '—' : pct(passP)}</text></svg>`;
    const causes = ((mis && mis.cause_meta) || []).filter(c => c.count > 0).sort((a, b) => b.count - a.count);
    const recipeItems = ((recipe && recipe.items) || []).slice(0, 4);
    const blindItems = ((blind && blind.never_attempted && blind.never_attempted.items) || []).slice(0, 5);
    view.innerHTML = `
      <section class="v19-hero">
        <div class="dg-gauge">
          ${gauge}
          <div>
            <h2>預估通過機率</h2>
            <p>${passP === null ? '作答紀錄不足，先完成一些真題後這裡會開始估算。' : `依各科作答表現（每題只算最近一次，共 ${pp.sample ? pp.sample.unique_questions : ''} 題）做 ${pp.simulations ? pp.simulations.toLocaleString() : ''} 次模擬估算；95% 區間 ${pct(ci && ci.low)}–${pct(ci && ci.high)}。`}
            ${bind ? `<br>目前最可能卡關的地方：<b>${esc(({ mean: '四科平均未達 60', english: '英語未達 50', zero: '有科目 0 分' })[bind] || SUBJ[bind] || bind)}</b>` : ''}</p>
            ${dash && dash.queue ? `<p style="margin-top:6px">距離 ${esc(dash.queue.exam_date)} 考試還有 <b>${dash.queue.days_left}</b> 天</p>` : ''}
          </div>
        </div>
      </section>
      <div class="v19-label">四科預估分數（實際作答表現推估，非保證）</div>
      <div class="v19-grid-4">
        ${subjects.map(s => {
          const sc5 = Number(s.expected_score);
          const low = Number.isFinite(sc5) && sc5 < 60;
          return `<div class="v19-stat${low ? ' warn' : ''}"><div class="k">${esc(s.name || SUBJ[s.id] || s.id)}</div>
            <div class="v">${Number.isFinite(sc5) ? sc5.toFixed(0) : '—'}<small>分</small></div>
            <div class="bar ${low ? 'accent' : ''}"><i style="width:0%" data-w="${Math.max(0, Math.min(100, sc5 || 0))}%"></i></div>
            <div class="k" style="margin-top:8px">已作答 ${s.attempts ?? 0} 題</div></div>`;
        }).join('') || '<div class="v19-stat">尚無資料</div>'}
      </div>
      ${honestHtml(honest, passP)}
      <div class="v19-label">本週先補這幾項</div>
      <div class="v19-list">
        ${recipeItems.length ? recipeItems.map(it => `<div class="v19-item"><div><div class="t">${it.rank}. ${esc(it.title)}</div><div class="s">${esc(it.reasonText || '')}</div></div>
          ${it.action && it.action.goto ? `<button class="btn btn-primary btn-sm" data-goto="${esc(it.action.goto)}"${it.action.param ? ` data-param="${esc(it.action.param)}"` : ''}>${esc(it.action.label || '開始')}</button>` : ''}</div>`).join('')
          : '<div class="v19-item"><div class="s">作答資料還不夠，先刷 30 題左右，系統就能開出補強處方。</div></div>'}
      </div>
      <div class="v19-label">知識盲區（高權重但從沒作答過）</div>
      <div class="v19-list">
        ${blindItems.length ? blindItems.map(b => `<div class="v19-item"><div><div class="t">${esc(b.title)}</div><div class="s">${esc(SUBJ[b.subject] || b.subject)}・題庫 ${b.questionCount} 題</div></div>
          <button class="btn btn-ghost btn-sm" data-goto="practice" data-param="kp:${esc(b.kpId)}">練這個考點</button></div>`).join('')
          : '<div class="v19-item"><div class="s">目前沒有未碰過的高權重考點。</div></div>'}
      </div>
      ${causes.length ? `<div class="v19-label">你的錯題規律</div>
      <div class="v19-list">${causes.map(c => `<div class="v19-item"><div><div class="t">${esc(c.label)}：${c.count} 題</div><div class="s">${esc(c.advice || '')}</div></div></div>`).join('')}</div>` : ''}
      ${lawChanged.length ? `<details class="card v19-fold" style="margin-top:22px"><summary>法規時效提醒：${lawChanged.filter(x => x.status === 'changed').length} 題答案依舊法、${lawChanged.filter(x => x.status !== 'changed').length} 題法規有修正</summary>
      <div class="v19-list" style="margin-top:12px">${lawChanged.map(x => `<div class="v19-item"><div><div class="t">${x.status === 'changed' ? '現行已不同' : '法規有修正'}｜${esc(x.point)}</div><div class="s">${esc(x.now)}</div></div>
        <button class="btn btn-ghost btn-sm" data-goto="practice" data-param="single:${esc(x.qid)}">看這題</button></div>`).join('')}</div>
      <p class="v19-note">已逐條比對現行條文的法規題會在考點卡顯示「現行條文」；尚未比對到的題目仍以官方答案為準，考前請再核對最新法規。</p></details>` : ''}
      <details class="card v19-fold" style="margin-top:22px"><summary>更多報表</summary>
        <div class="row" style="margin-top:12px">${KEEP_REPORTS.filter(x => V[x[0]]).map(x => `<button class="btn btn-ghost btn-sm" data-goto="${x[0]}">${esc(x[1])}</button>`).join('')}</div>
      </details>`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      view.querySelectorAll('[data-dash]').forEach(c => c.setAttribute('stroke-dashoffset', c.dataset.dash));
      view.querySelectorAll('[data-w]').forEach(b => { b.style.width = b.dataset.w; });
    }));
  }

  /* ---------- 保守估計：只看每題「第一次作答」，排除重複作答記住答案的加分（純前端計算，不改任何計分） ---------- */
  function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gammaInt(k, r) { let s = 0; for (let i = 0; i < k; i++) s -= Math.log(1 - r()); return s; } // 形狀參數為正整數的 Gamma
  function honestEstimate(rec, scoring) {
    if (!rec || !Array.isArray(rec.rows) || !scoring || !scoring.subjects || !scoring.official_pass) return null;
    const rule = scoring.official_pass;
    const subj = {};
    Object.keys(scoring.subjects).forEach(k => { subj[k] = { n: 0, c: 0, name: scoring.subjects[k].name, mock: scoring.subjects[k].mock_count || 50 }; });
    rec.rows.forEach(r => { if (r.attempt_index === 1 && subj[r.subject]) { subj[r.subject].n += 1; if (r.ok) subj[r.subject].c += 1; } });
    const keys = Object.keys(subj);
    const total = keys.reduce((a, k) => a + subj[k].n, 0);
    if (!total) return { total: 0, subj };
    const r = rng(20261110), N = 4000; let pass = 0;
    for (let i = 0; i < N; i++) {
      let sum = 0, eng = 0, zero = false;
      for (const k of keys) {
        const s = subj[k];
        const x = gammaInt(1 + s.c, r), y = gammaInt(1 + (s.n - s.c), r); const p = x / (x + y); // Beta(1+答對, 1+答錯)
        let hit = 0; for (let j = 0; j < s.mock; j++) if (r() < p) hit++;
        const score = hit / s.mock * 100; sum += score; if (k === rule.english_subject) eng = score; if (score === 0) zero = true;
      }
      if (sum / keys.length >= rule.average_min && eng >= rule.english_min && !(rule.zero_failing && zero)) pass++;
    }
    return { total, subj, p: pass / N, minN: Math.min.apply(null, keys.map(k => subj[k].n)) };
  }
  function honestHtml(h, passP) {
    if (!h) return '';
    if (!h.total) return '';
    const rows = Object.keys(h.subj).map(k => { const s = h.subj[k]; return `<div class="v19-stat"><div class="k">${esc(SUBJ[k] || s.name)}</div><div class="v">${s.n ? Math.round(s.c / s.n * 100) : '—'}<small>%</small></div><div class="k" style="margin-top:6px">首次作答 ${s.c}/${s.n} 題</div></div>`; }).join('');
    const gap = passP !== null && Number.isFinite(h.p) ? Math.round((passP - h.p) * 100) : null;
    const enough = h.minN >= 30;
    return `<div class="v19-label">保守估計（只算每題第一次作答）</div>
      <div class="card"><div class="row spread"><div><div class="muted">保守通過機率</div><div style="font-size:30px;font-weight:800;font-variant-numeric:tabular-nums">${enough ? pct(h.p) : '資料不足'}</div></div>
        <div class="muted" style="max-width:560px;line-height:1.7">重複作答同一題會因為記得答案而拉高正確率。這裡只取每一題第一次看到時的對錯來估算，較接近遇到新題的表現${enough && gap !== null && gap >= 5 ? `；比上方估計低 ${gap} 個百分點，差距主要來自重複作答` : ''}。${enough ? '' : '每一科都要先有 30 題以上的首次作答才會顯示機率；多刷沒做過的新題，這裡就會開始估算。'}</div></div>
        <div class="v19-grid-4" style="margin-top:14px">${rows}</div></div>`;
  }

  /* ================= 英語專區（v1.9.3）：情境連練＋必背單字；只讀既有 API，作答走原刷題 ================= */
  async function englishRender(view) {
    view.innerHTML = skeleton();
    const safe = p => T.api('GET', p).catch(() => null);
    const [kps, words, pp, weak, wb] = await Promise.all([safe('/api/kps?subject=english'), safe('/api/teaching-words'), safe('/api/diagnosis/pass-probability'), safe('/api/weakness/top'), safe('/api/wordbook')]);
    const eng = ((pp && pp.subjects) || []).find(x => x.id === 'english');
    const mastery = {}; ((weak && weak.items) || []).forEach(k => { mastery[k.kpId] = k; });
    const list = ((kps && kps.items) || []).map(k => Object.assign({ m: mastery[k.id] || {} }, k)).sort((a, b) => (b.question_ids || []).length - (a.question_ids || []).length);
    const have = new Set(((wb && (wb.items || wb.words || wb.entries)) || []).map(x => String(x.word || '').toLowerCase()));
    const items = (words && words.items) || [];
    const row = w => `<div class="en-word"><div><b>${esc(w.text)}</b><span>${esc(w.meaning)}</span></div>
      <div class="row"><button class="btn btn-ghost btn-sm" data-goto="practice" data-param="single:${esc(w.qid)}">看例題</button>
      ${w.single ? `<button class="btn btn-ghost btn-sm" data-en-add="${esc(w.text.toLowerCase())}" data-qid="${esc(w.qid)}" ${have.has(w.text.toLowerCase()) ? 'disabled' : ''}>${have.has(w.text.toLowerCase()) ? '已收藏' : '＋收藏'}</button>` : ''}</div></div>`;
    view.innerHTML = `
      <section class="v19-hero">
        <h2>英語專區</h2>
        <p>英語佔 80 題，而且有單科門檻（至少 50 分）。${eng && Number.isFinite(Number(eng.expected_score)) ? `你目前的英語預估是 <b>${Number(eng.expected_score).toFixed(0)}</b> 分。` : ''}先把常考情境一類一類練熟，再背題目裡真的出現過的單字。</p>
        <div class="row"><button class="btn" data-goto="practice" data-param="go:english">直接刷英語題</button><button class="btn btn-ghost-light" data-goto="wordbook">我的單詞本</button></div>
      </section>
      <div class="v19-label">情境連練（同一類題目連著做，最容易抓到規律）</div>
      <div class="v19-list">${list.map(k => { const n = (k.question_ids || []).length, m = k.m; const rate = m.attempts ? Math.round(m.okCount / m.attempts * 100) : null;
        return `<div class="v19-item"><div><div class="t">${esc(k.title)}</div><div class="s">題庫 ${n} 題${rate === null ? '・還沒做過' : `・做過 ${m.attempts} 次，答對 ${rate}%`}</div></div>
          <button class="btn ${rate !== null && rate < 60 ? 'btn-primary' : 'btn-ghost'} btn-sm" data-goto="practice" data-param="kp:${esc(k.id)}">連練這類</button></div>`; }).join('') || '<div class="v19-item"><div class="s">沒有英語考點資料。</div></div>'}</div>
      <div class="v19-label">必背單字與片語（${items.length} 個，全部來自 113–115 年考題的正確答案）</div>
      <div class="card"><div class="row spread"><div class="v19-seg" data-seg="enf"><button data-v="all" class="on">全部</button><button data-v="single">單字</button><button data-v="phrase">片語</button></div>
        <input class="input" id="enSearch" placeholder="搜尋英文或中文" style="max-width:240px" aria-label="搜尋單字"></div>
        <div id="enList" class="en-list"></div></div>`;
    const box = view.querySelector('#enList'); let mode = 'all';
    function draw() {
      const kw = (view.querySelector('#enSearch').value || '').trim().toLowerCase();
      const arr = items.filter(w => (mode === 'all' || (mode === 'single') === w.single) && (!kw || w.text.toLowerCase().includes(kw) || w.meaning.toLowerCase().includes(kw)));
      box.innerHTML = arr.map(row).join('') || '<div class="muted" style="padding:14px 0">找不到符合的單字。</div>';
    }
    draw();
    view.querySelector('#enSearch').oninput = draw;
    view.querySelectorAll('[data-seg="enf"] button').forEach(b => b.onclick = () => { mode = b.dataset.v; view.querySelectorAll('[data-seg="enf"] button').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-en-add]'); if (!b || b.disabled) return;
      b.disabled = true;
      try { await T.api('POST', '/api/wordbook/add', { word: b.dataset.enAdd, qid: b.dataset.qid, sentence: '' }); have.add(b.dataset.enAdd); b.textContent = '已收藏'; }
      catch (err) { b.disabled = false; T.toast('收藏失敗：' + err.message, 'err'); }
    });
  }

  /* ================= 歷屆真題 111–112（獨立題庫：有自己的作答進度，不寫學習紀錄、不進計分／SRS） ================= */
  const PE_REASON_LABEL = {
    english_cloze_gap: '英語克漏字待人工校對',
    english_layout_broken: '版面待人工整理',
    special_grant_pending_approval: '特殊給分・待人工核定',
    requires_image: '須對照原卷圖片',
    option_incomplete: '選項不全',
    glyph_order_abnormal: '選項順序待確認',
    track2_option_mismatch: '選項核對不一致',
    track2_stem_mismatch: '題幹核對不一致',
    answer_illegal: '答案待確認',
    answer_missing: '缺官方答案',
    empty_stem: '題幹待人工還原',
    option_contaminated: '選項文字待人工校對',
    symbol_lost: '符號待人工校對'
  };
  const PE_SHORT = { '0101': '領隊實務（一）', '0201': '領隊實務（二）', '0302': '觀光資源概要', '0401': '外國語（英語）', '0402': '外國語（日語）' };
  const PE_MIN_OPEN = 15;   // 開放題數低於此值的考卷視為「人工校對中」，不開放
  function peReasonText(q) {
    const set = [];
    (q.needs_human_reasons || []).forEach(r => { const t = PE_REASON_LABEL[r.split(':')[0]] || '待人工校對'; if (!set.includes(t)) set.push(t); });
    return set.join('、') || '待人工校對';
  }
  async function memoAdd(btn, qid) {
    btn.disabled = true;
    try {
      const r = await T.api('POST', '/api/memo-cards/add', { questionId: qid });
      btn.textContent = r.added_new === false ? '已在背誦卡中' : '已加入背誦卡';
    } catch (e) { btn.disabled = false; T.toast('加入背誦卡失敗：' + ((e.data && (e.data.message || e.data.error)) || e.message), 'err'); }
  }
  window.TLE_memoAdd = memoAdd;
  function peQuestionCard(q, prog, onChange) {
    const el = document.createElement('article');
    el.className = 'pe-q'; el.dataset.qid = q.id;
    const st = prog[q.id];
    const chip = () => { const s = prog[q.id]; return s ? `<span class="chip ${s.last ? 'ok' : 'red'}">上次${s.last ? '答對' : '答錯'}・做過 ${s.n} 次</span>` : '<span class="chip gray">還沒做</span>'; };
    el.innerHTML = `<div class="pe-head"><b>第 ${q.qno} 題</b><span class="pe-state">${chip()}</span></div>
      ${q.passage && q.passage.paras ? `<details class="pe-psg"${q.passage.qnos && q.qno === q.passage.qnos[0] ? ' open' : ''}><summary>閱讀文章（第 ${esc(String((q.passage.qnos || [])[0] || ''))}–${esc(String((q.passage.qnos || []).slice(-1)[0] || ''))} 題共用）</summary>${q.passage.paras.map(x => x.h ? `<h4>${esc(x.text)}</h4>` : `<p>${esc(x.text)}</p>`).join('')}</details>` : ''}
      <p class="pe-stem">${esc(q.stem)}</p>
      <div class="pe-opts"></div>
      <div class="pe-result" hidden></div>`;
    const optsBox = el.querySelector('.pe-opts'); const res = el.querySelector('.pe-result');
    let done = false;
    const paint = (ans, pick) => {
      optsBox.querySelectorAll('.option').forEach(x => {
        x.disabled = true;
        if (x.dataset.k === ans) x.classList.add('correct'); else if (x.dataset.k === pick) x.classList.add('wrong');
      });
    };
    ['A', 'B', 'C', 'D'].forEach(L => {
      const b = document.createElement('button');
      b.className = 'option'; b.dataset.k = L;
      b.innerHTML = `<span class="key">${L}</span><span>${esc(q.options[L] || '')}</span>`;
      b.onclick = async () => {
        if (done) return; done = true;
        let r;
        try { r = await T.api('POST', '/api/past-exam/answer', { id: q.id, pick: L }); }
        catch (e) { done = false; T.toast('送出失敗：' + e.message, 'err'); return; }
        paint(r.answer, L);
        if (r.saved) { const it = prog[q.id] || { n: 0, right: 0 }; it.n += 1; if (r.correct) it.right += 1; it.last = r.correct ? 1 : 0; prog[q.id] = it; }
        // 考點速懂（若這一題已寫好）
        T.api('GET', '/api/teaching/' + encodeURIComponent(q.id)).then(t => {
          if (!t || !t.found || !window.Teach) return;
          const w = document.createElement('div'); w.innerHTML = window.Teach.html(t.item, { id: q.id, subject: '' });
          const card = w.firstElementChild; const mrow = card.querySelector('[data-teach-memo]'); if (mrow) mrow.closest('.teach-row').remove();
          el.appendChild(card);
          if (t.item.memorize) { const mb = res.querySelector('.pe-memo'); if (mb && !mb.disabled) { mb.classList.add('btn-primary'); mb.classList.remove('btn-ghost'); mb.textContent = '這題靠背，加入背誦卡'; } }
        }).catch(() => {});
        el.querySelector('.pe-state').innerHTML = chip();
        res.hidden = false;
        res.className = 'pe-result ' + (r.correct ? 'ok' : 'bad');
        res.innerHTML = `<b>${r.correct ? '答對了' : '答錯了'}</b><span>官方答案：${esc(r.answer)}．${esc(q.options[r.answer] || '')}</span>
          <button class="btn btn-ghost btn-sm pe-memo">＋ 加入背誦卡</button>
          ${r.saved ? (r.next_due ? `<em>已排入複習：${esc(r.next_due)}</em>` : '') : '<em>唯讀模式，這次作答沒有儲存</em>'}`;
        res.querySelector('.pe-memo').onclick = ev => memoAdd(ev.currentTarget, q.id);
        if (onChange) onChange();
      };
      optsBox.appendChild(b);
    });
    return el;
  }
  async function pastExamHubRender(view) {
    view.innerHTML = skeleton();
    let meta, pg;
    try { [meta, pg] = await Promise.all([T.api('GET', '/api/past-exam/meta'), T.api('GET', '/api/past-exam/progress')]); }
    catch (e) { view.innerHTML = `<div class="card">歷屆真題載入失敗：${esc(e.message)}</div>`; return; }
    if (!meta.available) { view.innerHTML = '<div class="card">歷屆真題資料尚未就緒。</div>'; return; }
    const prog = pg.items || {};
    const doneBy = {};
    Object.keys(prog).forEach(id => { const k = id.slice(0, 8); doneBy[k] = (doneBy[k] || 0) + 1; });
    const openPapers = meta.papers.filter(p => p.verified >= PE_MIN_OPEN);
    const openTotal = openPapers.reduce((a, p) => a + p.verified, 0);
    const byYear = {};
    meta.papers.forEach(p => { (byYear[p.roc_year] = byYear[p.roc_year] || []).push(p); });
    let html = `<section class="v19-hero"><h2>歷屆真題　民國 111–112 年</h2>
      <p>主題庫收錄的是 113–115 年；這裡是 111、112 年的官方考古題，合起來共 5 年。依年度與科目分卷練習。答案依考選部公布的標準答案。</p>
      <div class="row">目前開放 <b>${openTotal}</b> 題，已做 <b>${Object.keys(prog).length}</b> 題</div></section>`;
    Object.keys(byYear).sort().reverse().forEach(yr => {
      html += `<div class="v19-label">民國 ${yr} 年</div><div class="v19-grid">`;
      byYear[yr].forEach(p => {
        const closed = p.verified < PE_MIN_OPEN;
        const done = doneBy[`${p.roc_year}-${p.subject_code}`] || 0;
        html += `<button class="v19-tile" data-goto="past-exam" data-param="paper:${p.roc_year}/${p.subject_code}"${closed ? ' disabled' : ''}>
          <span class="ico">${ICON.book}</span>
          <b>${esc(PE_SHORT[p.subject_code] || p.subject_name)}</b>
          <span class="d">${closed ? '人工校對中，暫不開放' : `可練 ${p.verified} 題${p.locked ? `（另 ${p.locked} 題校對中）` : ''}`}</span>
          ${closed ? '' : `<span class="n">已做 ${done}／${p.verified}</span>`}</button>`;
      });
      html += '</div>';
    });
    html += '<p class="v19-note">英語科 111–112 年的填空位置與閱讀文章，已依考選部官方題本逐題補回並經核對後開放。歷屆真題答過的題會一起排進「複習」，答錯的會進「錯題本」；主題庫 690 題的熟度與預估通過機率不受影響。</p>';
    view.innerHTML = html;
  }
  async function pastExamPaperRender(view, roc, code) {
    view.innerHTML = skeleton();
    let data, pg;
    try { [data, pg] = await Promise.all([T.api('GET', `/api/past-exam/${roc}/${code}`), T.api('GET', '/api/past-exam/progress')]); }
    catch (e) { view.innerHTML = `<div class="card">載入失敗：${esc(e.message)}</div>`; return; }
    const p = data.paper; const prog = pg.items || {};
    const open = (data.questions || []).filter(q => q.status === 'verified' && !q.all_correct && !q.answer_accept);
    const locked = (data.questions || []).filter(q => !open.includes(q));
    view.innerHTML = `<section class="v19-hero">
        <button class="btn btn-ghost" id="peBack">← 回到選卷</button>
        <h2>民國 ${p.roc_year} 年　${esc(PE_SHORT[p.subject_code] || p.subject_name)}</h2>
        <p id="peStat"></p>
        <div class="pe-filter" role="tablist">
          <button class="chip-btn on" data-f="all">全部</button><button class="chip-btn" data-f="todo">還沒做</button><button class="chip-btn" data-f="wrong">上次答錯</button>
        </div>
      </section><div id="peList"></div>
      ${locked.length ? `<details class="pe-locked"><summary>另有 ${locked.length} 題校對中，暫不開放</summary><ul>${locked.map(q => `<li>第 ${q.qno} 題：${esc(q.all_correct || q.answer_accept ? '特殊給分・待人工核定' : peReasonText(q))}</li>`).join('')}</ul></details>` : ''}`;
    view.querySelector('#peBack').onclick = () => T.goto('past-exam');
    const list = view.querySelector('#peList'); let filter = 'all';
    const stat = () => {
      const done = open.filter(q => prog[q.id]); const right = done.filter(q => prog[q.id].last).length;
      view.querySelector('#peStat').textContent = `可練 ${open.length} 題・已做 ${done.length} 題${done.length ? `・最近一次答對 ${right} 題` : ''}。點選項就會對答案。`;
    };
    const draw = () => {
      list.innerHTML = '';
      const qs = open.filter(q => filter === 'all' ? true : filter === 'todo' ? !prog[q.id] : (prog[q.id] && !prog[q.id].last));
      if (!qs.length) { list.innerHTML = `<div class="card">${filter === 'todo' ? '這份考卷開放的題目都做過了。' : filter === 'wrong' ? '目前沒有上次答錯的題。' : '這份考卷目前沒有開放的題目。'}</div>`; return; }
      qs.forEach(q => list.appendChild(peQuestionCard(q, prog, stat)));
    };
    view.querySelectorAll('.pe-filter .chip-btn').forEach(b => b.onclick = () => {
      filter = b.dataset.f; view.querySelectorAll('.pe-filter .chip-btn').forEach(x => x.classList.toggle('on', x === b)); draw();
    });
    stat(); draw();
  }
  function pastExamRender(view, param) {
    const m = typeof param === 'string' && param.match(/^paper:(\d{3})\/(\d{4})/);
    if (m) return pastExamPaperRender(view, m[1], m[2]);
    return pastExamHubRender(view);
  }

  /* ================= 背誦卡：把要硬背的題收成翻卡（內容由伺服器依題幹與官方答案產生） ================= */
  async function memoRender(view) {
    view.innerHTML = skeleton();
    let data;
    try { data = await T.api('GET', '/api/memo-cards'); }
    catch (e) { view.innerHTML = `<div class="card">背誦卡載入失敗：${esc(e.message)}</div>`; return; }
    let cards = data.cards || []; let filter = 'todo';
    view.innerHTML = `<section class="v19-hero"><h2>背誦卡</h2>
        <p>有些題理解了還是得背。作答後按「加入背誦卡」，題目就會收在這裡：先看題目自己回想，再翻面對答案。</p>
        <div class="row" id="memoStat"></div>
        <div class="pe-filter"><button class="chip-btn on" data-f="todo">還沒記住</button><button class="chip-btn" data-f="all">全部</button><button class="chip-btn" data-f="known">已記住</button></div>
      </section><div id="memoList" class="memo-grid"></div>`;
    const list = view.querySelector('#memoList');
    const stat = () => { view.querySelector('#memoStat').innerHTML = `共 <b>${cards.length}</b> 張・還沒記住 <b>${cards.filter(c => !c.known).length}</b> 張`; };
    const draw = () => {
      stat(); list.innerHTML = '';
      const cs = cards.filter(c => filter === 'all' ? true : filter === 'known' ? c.known : !c.known);
      if (!cs.length) {
        list.innerHTML = `<div class="card">${cards.length ? (filter === 'todo' ? '都記住了。可以切到「全部」再抽查一次。' : '這個分類目前沒有卡片。') : '還沒有背誦卡。到刷題或歷屆真題作答後，按「加入背誦卡」就會出現在這裡。'}</div>`;
        return;
      }
      cs.forEach(c => {
        const el = document.createElement('article'); el.className = 'memo-card' + (c.known ? ' known' : '');
        el.innerHTML = `<div class="memo-label">${esc(c.label)}</div>
          <p class="memo-front">${esc(c.front)}</p>
          <div class="memo-back" hidden><b>${esc(c.back)}</b>${c.point ? `<span>考點：${esc(c.point)}</span>` : ''}${c.memo ? `<span>記憶法：${esc(c.memo)}</span>` : ''}${c.law_changed ? `<span class="memo-warn">注意：這是出題當時的答案，現行法規已不同。</span><span>${esc(c.law_changed)}</span>` : ''}</div>
          <div class="memo-actions">
            <button class="btn btn-primary btn-sm" data-a="flip">看答案</button>
            <button class="btn btn-ghost btn-sm" data-a="known" hidden>${c.known ? '改回還沒記住' : '記住了'}</button>
            <button class="btn btn-ghost btn-sm" data-a="del">移除</button>
          </div>`;
        const back = el.querySelector('.memo-back'); const bk = el.querySelector('[data-a="known"]');
        el.querySelector('[data-a="flip"]').onclick = ev => { back.hidden = !back.hidden; bk.hidden = back.hidden; ev.currentTarget.textContent = back.hidden ? '看答案' : '蓋起來'; };
        bk.onclick = async () => {
          try { await T.api('POST', '/api/memo-cards/mark', { questionId: c.qid, known: !c.known }); c.known = !c.known; draw(); }
          catch (e) { T.toast('儲存失敗：' + e.message, 'err'); }
        };
        el.querySelector('[data-a="del"]').onclick = async () => {
          try { await T.api('POST', '/api/memo-cards/remove', { questionId: c.qid }); cards = cards.filter(x => x !== c); draw(); }
          catch (e) { T.toast('移除失敗：' + e.message, 'err'); }
        };
        list.appendChild(el);
      });
    };
    view.querySelectorAll('.pe-filter .chip-btn').forEach(b => b.onclick = () => {
      filter = b.dataset.f; view.querySelectorAll('.pe-filter .chip-btn').forEach(x => x.classList.toggle('on', x === b)); draw();
    });
    draw();
  }

  /* ================= 資源 ================= */
  function resourceRender(view) {
    view.innerHTML = `
      <div class="v19-label" style="margin-top:4px">讀懂、記牢</div>
      <div class="v19-grid">
        ${tile({ goto: 'english19', icon: 'word', tone: 'amber', title: '英語專區', desc: '情境連練、必背單字與片語' })}
        ${tile({ goto: 'readingbank', icon: 'book', title: '逐題導讀', desc: '每題白話拆解、選項陷阱與出處' })}
        ${tile({ goto: 'kps', icon: 'map', title: '知識點庫', desc: '64 個考點與對應題目、導圖' })}
        ${tile({ goto: 'tips', icon: 'bulb', title: '考試技巧', desc: '經歷屆題回測的答題策略' })}
        ${tile({ goto: 'wordbook', icon: 'word', title: '英語單詞本', desc: '收藏的單字、翻卡與挖空' })}
      </div>`;
  }

  /* ================= 設定 ================= */
  const DEV_CARDS = [
    { goto: 'dashboard-classic', title: '原版指揮艙', desc: 'v1.8 的首頁版面' },
    { goto: 'autopilot', title: '自動駕駛', desc: '系統自動推進下一題' },
    { goto: 'variants', title: 'AI 變體題庫', desc: '變體獨立統計，不計入真題' },
    { goto: 'bank', title: '虛擬題庫', desc: '自建練習題' },
    { goto: 'package', title: '打包更新', desc: '產製離線更新包' },
    { goto: 'verify', title: '驗證紀錄', desc: '資料保真與驗證清單' },
    { goto: 'audit', title: '來源稽核', desc: '題目來源與待確認清單' },
    { goto: 'records', title: '做題紀錄', desc: '逐筆紀錄與匯出' },
    { goto: 'about', title: '關於與授權', desc: '版本、授權、免責聲明' }
  ];
  function settingsRender(view) {
    const CT = (T.state && T.state.brand && T.state.brand.contact) || {}; // v3.9.3 聯絡資訊
    const seg = (name, opts, cur) => `<div class="v19-seg" data-seg="${name}">${opts.map(([v, l]) => `<button data-v="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    view.innerHTML = `
      <div class="card">
        <div class="section-title" style="margin-top:0">閱讀舒適度</div>
        <div class="v19-item" style="border:0;padding:6px 0"><div><div class="t">題目字級</div><div class="s">只改顯示大小，不影響任何紀錄</div></div>${seg('size', [['md', '標準'], ['lg', '大'], ['xl', '特大']], PREFS.size)}</div>
        <div class="v19-item" style="border:0;padding:6px 0"><div><div class="t">護眼紙張底色</div><div class="s">長時間刷題時降低白底眩光</div></div>
          <label class="v19-switch"><input type="checkbox" id="prefPaper" ${PREFS.paper ? 'checked' : ''}><span></span></label></div>
        <div class="v19-item" style="border:0;padding:6px 0"><div><div class="t">深色模式</div><div class="s">晚上刷題比較不刺眼</div></div>
          <label class="v19-switch"><input type="checkbox" id="prefDark" ${PREFS.dark ? 'checked' : ''}><span></span></label></div>
      </div>
      <div class="card" style="margin-top:14px">
        <div class="section-title" style="margin-top:0">備份與轉移進度</div>
        <div class="v19-note" style="margin:0 0 12px">答題紀錄只存在這台電腦。換電腦或重裝前先匯出備份，在新電腦匯入就能接續；匯入前系統會自動備份目前的紀錄。</div>
        <div class="row">
          <button class="btn btn-primary" id="btnExport">匯出我的進度</button>
          <button class="btn btn-ghost" id="btnImport">匯入進度</button>
        </div>
        <input type="file" id="importFile" accept=".zip,application/zip" style="display:none">
      </div>
      <div class="card" style="margin-top:14px" id="devCard">
        <div class="v19-item" style="border:0;padding:0"><div><div class="t">顯示進階工具</div><div class="s">自動駕駛、變體題庫、打包更新、驗證、稽核、紀錄匯出等低頻功能</div></div>
          <label class="v19-switch"><input type="checkbox" id="prefDev" ${PREFS.dev ? 'checked' : ''}><span></span></label></div>
        <div id="devBox" style="margin-top:14px;${PREFS.dev ? '' : 'display:none'}"><div class="v19-grid">${DEV_CARDS.filter(c => V[c.goto]).map(c => tile({ goto: c.goto, icon: 'layers', title: c.title, desc: esc(c.desc) })).join('')}</div></div>
      </div>
      <div class="card" style="margin-top:14px" id="lanCard">
        <div class="v19-item" style="border:0;padding:0"><div><div class="t">用手機刷題</div><div class="s">開啟後，手機用瀏覽器連進來，進度和電腦是同一份；在家用 Wi-Fi，在外面可以搭配免費的 Tailscale</div></div>
          <label class="v19-switch"><input type="checkbox" id="prefLan"><span></span></label></div>
        <div id="lanBox" style="display:none;margin-top:14px"></div>
      </div>
      <div class="card" style="margin-top:14px" id="trackCard">
        <div class="section-title" style="margin-top:0">外語考科</div>
        <div class="v19-note" style="margin:0 0 12px">選你報名的外語。換了以後程式會重新開啟，題庫、解析、歷屆試題與模擬考都換成那個語言；其他三科和學習紀錄不受影響。</div>
        <div class="seg" data-seg="track" style="display:inline-flex" role="group" aria-label="外語考科">${[['english', '\u82f1\u8a9e'], ['japanese', '\u65e5\u8a9e']].map(([k, l]) => `<button type="button" data-v="${k}" class="${(window.TLE_TRACK === 'japanese' ? 'japanese' : 'english') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="v19-note" id="trackMsg" style="margin:8px 0 0" aria-live="polite"></div>
      </div>
      <div class="card" style="margin-top:14px;display:none" id="acctCard">
        <div class="section-title" style="margin-top:0">帳號與購買</div>
        <div class="v19-note" id="acctTxt" style="margin:0 0 12px"></div>
        <div class="row" id="acctBtns"></div>
        <div id="nickBox" style="display:none;margin-top:14px">
          <label class="v19-note" for="nickIn" style="display:block;margin:0 0 6px">暱稱（選填）：有填的話，購買後暱稱和付款時間會顯示在官網；留空就不顯示。</label>
          <div class="row"><input id="nickIn" class="v2-input" maxlength="12" autocomplete="nickname" style="max-width:240px"><button class="btn btn-ghost" id="nickSave">儲存暱稱</button></div>
          <div class="v19-note" id="nickMsg" style="margin:8px 0 0" aria-live="polite"></div>
        </div>
      </div>
      ${CT.email ? `<div class="card" style="margin-top:14px" id="contactCard">
        <div class="section-title" style="margin-top:0">聯絡我們</div>
        <div class="v19-note" style="margin:0 0 12px">使用上有問題、想申請退款或換電腦，都可以寫信給${CT.name ? ` ${esc(CT.name)}` : '我們'}。回報程式問題時，請附上「附錄 → 遇到問題時 → 匯出錯誤紀錄」的檔案。</div>
        <div class="row"><a class="btn btn-ghost" href="mailto:${esc(CT.email)}">寫信到 ${esc(CT.email)}</a><button class="btn btn-ghost" id="btnCopyMail">複製信箱</button></div>
        <div class="v19-note" id="copyMailMsg" style="margin:8px 0 0" aria-live="polite"></div>
      </div>` : ''}
      ${!PREFS.dev && V.about ? `<p class="v19-note"><button class="btn btn-ghost btn-sm" data-goto="about">關於與授權</button></p>` : ''}`;
    // 12-10 手機版：設定從「我的」右上角進來，頁首放返回鍵
    if (window.V2 && V2.isPhone && V2.isPhone()) {
      const hd = document.createElement('div');
      hd.className = 'v2-head m-back';
      hd.innerHTML = `<button type="button" class="m-icon-btn" aria-label="返回我的" style="margin-left:0">${V2.I.chev.replace('<path d="m9 5 7 7-7 7"/>', '<path d="m15 5-7 7 7 7"/>')}</button><h1 class="v2-h1">設定</h1>`;
      hd.querySelector('button').onclick = () => T.goto('v2-progress');
      view.insertBefore(hd, view.firstChild);
    }
    // v3.9.4 帳號與購買：會員功能有啟用才顯示（開發用或未啟用的版本看不到）
    const drawAcct = (st) => {
      const card = view.querySelector('#acctCard');
      if (!card || !st || !st.active || !window.TLEMember) return;
      const fmt = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`; };
      const lines = [];
      if (st.plan === 'license') lines.push('這台電腦已用授權碼開通' + (st.label ? '：' + esc(st.label) : ''));
      else if (st.plan === 'paid') lines.push('已購買完整版' + (st.paid_until ? '，可以用到 ' + fmt(st.paid_until) : '') + (st.via === 'key' ? '（授權碼）' : ''));
      else if (st.plan === 'trial') lines.push(`免費試用中，還有 ${esc(st.days_left)} 天`);
      lines.push(st.logged_in ? '登入帳號：' + esc(st.email || '') : '還沒登入會員帳號');
      view.querySelector('#acctTxt').innerHTML = lines.join('<br>');
      const btns = [];
      if (!st.logged_in) btns.push('<button class="btn btn-ghost" data-acct="auth">登入或註冊會員</button>');
      if (st.plan !== 'paid' && st.plan !== 'license' && st.can_buy) btns.push('<button class="btn btn-ghost" data-acct="buy">購買完整版</button>');
      btns.push('<button class="btn btn-ghost" data-acct="key">輸入授權碼</button>');
      view.querySelector('#acctBtns').innerHTML = btns.join('');
      view.querySelectorAll('[data-acct]').forEach(b => { b.onclick = () => window.TLEMember.open(b.dataset.acct, b.dataset.acct === 'auth' ? 'signup' : ''); });
      const nb = view.querySelector('#nickBox');
      if (nb && st.logged_in) {
        nb.style.display = ''; const ni = view.querySelector('#nickIn'); ni.value = st.nickname || '';
        view.querySelector('#nickSave').onclick = async () => {
          const m = view.querySelector('#nickMsg'); m.textContent = '儲存中…';
          try { const r = await T.api('POST', '/api/member/nickname', { nickname: ni.value }); m.textContent = (r && r.message) || '沒有成功，請再試一次'; if (r && r.ok) ni.value = r.nickname || ''; }
          catch (e) { m.textContent = '沒有成功：' + e.message; }
        };
      }
      card.style.display = '';
    };
    T.api('GET', '/api/member/status').then(drawAcct).catch(() => { /* 沒有會員功能就不顯示 */ });
    const cm = view.querySelector('#btnCopyMail');
    if (cm) cm.onclick = async () => { const m = view.querySelector('#copyMailMsg'); try { await navigator.clipboard.writeText(CT.email); m.textContent = '已複製信箱：' + CT.email; } catch (e) { m.textContent = '沒辦法自動複製，請手動選取：' + CT.email; } };
    view.querySelectorAll('[data-seg="track"] button').forEach(b => b.onclick = () => { if (window.TLETrack) window.TLETrack.choose(b.dataset.v, view.querySelector('#trackMsg')); });
    view.querySelectorAll('[data-seg="size"] button').forEach(b => b.onclick = () => {
      PREFS.size = b.dataset.v; savePrefs(PREFS); applyPrefs(PREFS);
      view.querySelectorAll('[data-seg="size"] button').forEach(x => x.classList.toggle('on', x === b));
    });
    view.querySelector('#prefPaper').onchange = e => { PREFS.paper = e.target.checked; savePrefs(PREFS); applyPrefs(PREFS); };
    view.querySelector('#prefDark').onchange = e => { PREFS.dark = e.target.checked; savePrefs(PREFS); applyPrefs(PREFS); };
    const lanBox = view.querySelector('#lanBox'), lanSw = view.querySelector('#prefLan');
    // v3.9.1 手機連線：在家（同一個 Wi-Fi）＋在外面（Tailscale）；網址附 QR code，手機相機一掃就開
    if (!document.getElementById('lan-css')) {
      const st = document.createElement('style'); st.id = 'lan-css';
      st.textContent = `.lan-sec{margin-top:16px;padding-top:14px;border-top:1px solid var(--hair,rgba(23,18,15,.085))}.lan-sec>.t{font-weight:700}
.lan-pair{display:flex;align-items:center;flex-wrap:wrap;gap:14px;margin:10px 0}.lan-qr{width:132px;height:132px;flex:none;border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px var(--hair-2,rgba(23,18,15,.16))}.lan-qr svg{display:block;width:100%;height:100%}
.lan-steps{margin:10px 0 0;padding-left:22px;line-height:1.8}.lan-steps li{margin-bottom:12px}.lan-steps .btn{margin:4px 6px 4px 0}
.lan-ok{display:inline-block;margin-left:6px;padding:0 8px;border-radius:999px;background:var(--ok-soft,#E6F5EC);color:var(--ok,#157A3E);font-size:13px;font-weight:700}`;
      document.head.appendChild(st);
    }
    const lanQr = (u, label) => (window.TLEQR ? `<div class="lan-qr">${window.TLEQR.svg(u, { label: label || ('用手機相機掃描開啟 ' + u) })}</div>` : '');
    const lanBlock = (title, sub, urls) => `<div class="lan-sec"><div class="t">${title}</div><div class="v19-note" style="margin:4px 0 0">${sub}</div>${urls.map(u => `<div class="lan-pair">${lanQr(u)}<div class="lan-url">${esc(u)}</div></div>`).join('')}</div>`;
    function lanGuide(ts) {
      ts = ts || {};
      return `<div class="lan-sec"><div class="t">在外面也能用（免費，手機和電腦各裝一個 App）</div>
        <div class="v19-note" style="margin:4px 0 0">裝好 Tailscale 後，手機在任何地方都能連回這台電腦，進度一樣是同一份。只有你自己的裝置連得到。</div>
        <ol class="lan-steps">
          <li><b>電腦</b>：安裝 Tailscale${ts.installed ? '<span class="lan-ok">已安裝</span>' : ''}<br><button type="button" class="btn btn-ghost btn-sm" data-ext="https://tailscale.com/download/windows">開啟下載頁</button>安裝後用 Google、Microsoft 或 Apple 帳號登入。</li>
          <li><b>手機</b>：iPhone 到 App Store、Android 到 Google Play 搜尋「Tailscale」安裝，用<b>同一個帳號</b>登入，並把它打開。也可以用手機相機掃這個 QR code 開下載頁：<div class="lan-pair">${lanQr('https://tailscale.com/download', '用手機相機掃描開啟 Tailscale 下載頁')}</div></li>
          <li>回到這裡按<button type="button" class="btn btn-ghost btn-sm" data-lan-refresh="1">重新偵測</button>，就會出現「在外面用」的網址和 QR code。</li>
        </ol></div>`;
    }
    function drawLan(c) {
      lanSw.checked = !!c.enabled; lanBox.style.display = c.enabled ? '' : 'none';
      if (!c.enabled) return;
      const home = c.lan_urls || c.urls || []; const away = c.remote_urls || [];
      lanBox.innerHTML = `<div class="lan-code"><span>連線碼</span><b>${esc(c.code || '')}</b></div>
        ${home.length ? lanBlock('在家：手機和電腦連同一個 Wi-Fi', '用手機相機掃描，或在手機瀏覽器輸入網址，再輸入上面的連線碼。', home) : '<div class="v19-note" style="margin-top:12px">找不到區域網路位址，請確認電腦已連上 Wi-Fi。</div>'}
        ${away.length ? lanBlock('在外面：已連上 Tailscale', '手機先打開 Tailscale（顯示已連線），再掃描或輸入這個網址。在家也可以用這個網址。', away) : lanGuide(c.tailscale)}
        <div class="v19-note" style="margin-top:14px">電腦上的軟體要開著，手機才連得到；電腦進入睡眠也會連不上（Windows 設定 › 系統 › 電源，插電時把「睡眠」改成「永不」）。第一次開啟時 Windows 防火牆會詢問，請選「允許」。手機瀏覽器選單裡的「加入主畫面」，之後就能像 App 一樣一鍵打開。不用時把開關關掉。</div>`;
    }
    lanBox.addEventListener('click', async e => {
      const ext = e.target.closest('[data-ext]'); if (ext) { window.open(ext.dataset.ext, '_blank', 'noopener'); return; }
      if (e.target.closest('[data-lan-refresh]')) { try { drawLan(await T.api('GET', '/api/lan')); T.toast && T.toast('已重新偵測'); } catch (err) { /* 下次再試 */ } }
    });
    try { if (sessionStorage.getItem('tle_goto_lan')) { sessionStorage.removeItem('tle_goto_lan'); setTimeout(() => { const card = view.querySelector('#lanCard'); if (card) card.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 120); } } catch (e) { /* 沒有 sessionStorage 就不捲動 */ }
    T.api('GET', '/api/lan').then(drawLan).catch(() => { view.querySelector('#lanCard').style.display = 'none'; });
    lanSw.onchange = async e => {
      try { await T.api('POST', '/api/lan', { enabled: e.target.checked }); drawLan(await T.api('GET', '/api/lan')); }
      catch (err) { e.target.checked = !e.target.checked; T.toast('設定失敗：' + err.message, 'err'); }
    };
    view.querySelector('#prefDev').onchange = e => {
      PREFS.dev = e.target.checked; savePrefs(PREFS); applyPrefs(PREFS);
      view.querySelector('#devBox').style.display = PREFS.dev ? '' : 'none';
    };

    // ----- B1 備份與轉移 -----
    // 匯出：直接指向後端下載端點（瀏覽器依 Content-Disposition 存成 ZIP）
    view.querySelector('#btnExport').onclick = () => {
      const a = document.createElement('a');
      a.href = '/api/progress/export'; a.rel = 'noopener'; a.click();
    };
    const importFile = view.querySelector('#importFile');
    view.querySelector('#btnImport').onclick = () => importFile.click();
    importFile.onchange = async e => {
      const file = e.target.files && e.target.files[0];
      e.target.value = ''; // 清空，讓同一個檔案可再次選取
      if (!file) return;
      // 匯入會覆蓋目前進度（後端會先備份），先讓使用者確認
      const ok = window.confirm('匯入會以備份檔取代目前的答題紀錄（系統會先自動備份現有紀錄）。確定要匯入「' + file.name + '」嗎？');
      if (!ok) return;
      try {
        const buf = await file.arrayBuffer();
        const r = await T.upload('/api/progress/import', new Blob([buf], { type: 'application/zip' }));
        T.toast(`匯入成功：${r.answer_count} 題紀錄、${r.word_count} 個單字，舊檔已備份`);
      } catch (err) {
        T.toast(err.message || '匯入失敗', 'err');
      }
    };
  }

  /* ================= 作答體驗（v1.9.2）：進度條、鍵盤、固定的下一題；純介面，不碰作答 API ================= */
  function enhancePractice() {
    const root = document.getElementById('practiceRoot'); if (!root) return;
    const card = root.querySelector(':scope > .card'); if (!card) return;
    if (!card.querySelector('.q-progress')) {
      const meta = card.querySelector('.row.spread .muted'); const m = meta && meta.textContent.match(/第\s*(\d+)\s*\/\s*(\d+)\s*題/);
      if (m && Number(m[2]) > 1) {
        const bar = document.createElement('div'); bar.className = 'q-progress'; bar.innerHTML = `<i style="width:${Math.round((Number(m[1]) - 1) / Number(m[2]) * 100)}%"></i>`;
        card.prepend(bar);
      }
    }
    const opt = card.querySelector('#optBox');
    if (opt && !card.querySelector('.q-keys') && !card.querySelector('#reveal .reveal')) {
      const hint = document.createElement('div'); hint.className = 'q-keys'; hint.textContent = '鍵盤：1–4 或 A–D 作答，Enter 下一題';
      opt.after(hint);
    }
    if (card.querySelector('#reveal .reveal')) { const h = card.querySelector('.q-keys'); if (h) h.remove(); }
  }
  let enhTimer = null;
  new MutationObserver(() => { clearTimeout(enhTimer); enhTimer = setTimeout(enhancePractice, 30); }).observe(document.getElementById('view'), { childList: true, subtree: true });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target && e.target.tagName) || ''; if (/INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable)) return;
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    const idx = { A: 0, B: 1, C: 2, D: 3, '1': 0, '2': 1, '3': 2, '4': 3 }[k];
    const mock = document.getElementById('mockExam');
    if (mock && mock.querySelector('.option')) { // 模擬考：選答案、左右換題
      if (idx !== undefined) { const o = mock.querySelectorAll('.option')[idx]; if (o) { o.click(); e.preventDefault(); } }
      else if (k === 'ArrowRight') document.getElementById('mkNext')?.click();
      else if (k === 'ArrowLeft') document.getElementById('mkPrev')?.click();
      return;
    }
    if (window.KEY_ANSWER && 'ABCD'.includes(k) && idx !== undefined) { // 1–4 已由 core.js 處理，這裡補 A–D
      const btns = document.querySelectorAll('#practiceRoot .option:not(:disabled)'); if (btns[idx]) { btns[idx].click(); e.preventDefault(); }
      return;
    }
    if ((k === 'Enter' || k === 'ArrowRight') && !window.KEY_ANSWER) { const n = document.getElementById('qNext'); if (n && n.offsetParent !== null) { n.click(); e.preventDefault(); } }
  });

  /* ---------- 註冊視圖 ---------- */
  V['practice-hub'] = { id: 'practice-hub', label: '刷題', icon: '', render: practiceHubRender };
  V.diagnose = { id: 'diagnose', label: '診斷', icon: '', render: diagnoseRender };
  V['resource-hub'] = { id: 'resource-hub', label: '資源', icon: '', render: resourceRender };
  V.english19 = { id: 'english19', label: '英語專區', icon: '', render: englishRender };
  V.settings19 = { id: 'settings19', label: '設定', icon: '', render: settingsRender };
  V['past-exam'] = { id: 'past-exam', label: '歷屆真題', icon: 'book', render: pastExamRender };
  V['memo-cards'] = { id: 'memo-cards', label: '背誦卡', icon: 'bulb', render: memoRender };

  /* ---------- 導覽列：四大場景＋診斷＋資源＋設定 ---------- */
  const NAV = [
    { id: 'dashboard', label: '首頁', icon: 'home' },
    { id: 'practice-hub', label: '刷題', icon: 'practice' },
    { id: 'practice', param: 'review:', key: 'review', label: '複習', icon: 'review' },
    { id: 'mock', label: '模考', icon: 'mock' },
    { id: 'sprint', label: '衝刺', icon: 'sprint' },
    { id: 'diagnose', label: '診斷', icon: 'diag' },
    { id: 'resource-hub', label: '資源', icon: 'book' }
  ];
  // 子視圖 → 導覽高亮
  const PARENT = {
    practice: 'practice-hub', mistakes: 'practice-hub', wordbook: 'resource-hub', variants: 'settings19', autopilot: 'settings19',
    'past-exam': 'practice-hub', 'memo-cards': 'practice-hub',
    english19: 'resource-hub', readingbank: 'resource-hub', kps: 'resource-hub', tips: 'resource-hub', bank: 'settings19', pacing: 'practice-hub',
    'dashboard-classic': 'settings19', package: 'settings19', verify: 'settings19', audit: 'settings19', about: 'settings19', records: 'settings19',
    'analytics-hub': 'diagnose', 'system-hub': 'settings19'
  };
  DETAIL_IDS.forEach(id => { if (!PARENT[id]) PARENT[id] = 'diagnose'; });

  window.buildNav = function () {
    const nav = document.getElementById('nav');
    nav.setAttribute('role', 'navigation');
    nav.innerHTML = NAV.map(it =>
      `<button class="nav-btn" data-view="${esc(it.key || it.id)}" data-target="${esc(it.id)}"${it.param ? ` data-p="${esc(it.param)}"` : ''} aria-label="${esc(it.label)}">${ICON[it.icon]}<span class="lbl">${esc(it.label)}</span></button>`).join('')
      + `<span class="nav-spacer"></span><button class="nav-btn nav-icon-only" data-view="settings19" data-target="settings19" aria-label="設定" title="設定">${ICON.gear}</button>`;
    nav.querySelectorAll('.nav-btn').forEach(b => { b.onclick = () => T.goto(b.dataset.target, b.dataset.p || undefined); });
  };

  /* ---------- 換頁後：舊導覽列高亮（11-26 改用 T.onAfterGoto 掛鉤，不再包一層 goto） ---------- */
  T.onAfterGoto(function (name, param) {
    let hub = PARENT[name] || name;
    if (name === 'practice' && typeof param === 'string' && param.indexOf('review') === 0) hub = 'review';
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === hub));
  });

  /* ================= B2 新手引導（首次使用，只記 localStorage，不寫後端） ================= */
  const ONBOARD_KEY = 'tle_onboarding_done_v19';
  const ONBOARD_STEPS = [
    { icon: 'book', title: '離線練習，不綁網路', text: '690 題官方歷屆試題都在程式裡，沒網路也能練；你的答題紀錄只存在這台電腦。' },
    { icon: 'practice', title: '一個按鈕開始', text: '首頁主按鈕會帶你做今天的新題與複習，不用自己規劃；可用鍵盤 A–D 選答、Enter 下一題。' },
    { icon: 'bulb', title: '考點速懂，自動複習', text: '答完看白話解析理解觀念；系統會在你快忘記時安排複習，還不熟的題會收進錯題本。' },
    { icon: 'flag', title: '備份進度，安心換電腦', text: '到「設定」可匯出進度備份，換電腦或重裝後匯入就能接續；匯入前系統會自動備份目前紀錄。' }
  ];

  function showOnboarding() {
    let step = 0;
    const overlay = document.createElement('div');
    overlay.className = 'tle-onb';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '新手引導');

    function finish() {
      overlay.remove();
      try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (e) { /* 受限環境不影響使用 */ }
    }
    function render() {
      const s = ONBOARD_STEPS[step], last = step === ONBOARD_STEPS.length - 1;
      overlay.innerHTML = `
        <div class="tle-onb-scrim"></div>
        <div class="tle-onb-card">
          <button class="tle-onb-skip" type="button">跳過</button>
          <div class="tle-onb-icon">${ICON[s.icon] || ICON.book}</div>
          <div class="tle-onb-dots">${ONBOARD_STEPS.map((_, i) => `<i class="${i === step ? 'on' : ''}"></i>`).join('')}</div>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
          <div class="tle-onb-actions">
            <button class="btn btn-ghost tle-onb-prev" type="button" ${step === 0 ? 'disabled' : ''}>上一步</button>
            <button class="btn btn-primary tle-onb-next" type="button">${last ? '開始使用' : '下一步'}</button>
          </div>
        </div>`;
      overlay.querySelector('.tle-onb-skip').onclick = finish;
      overlay.querySelector('.tle-onb-scrim').onclick = finish;
      overlay.querySelector('.tle-onb-prev').onclick = () => { if (step > 0) { step--; render(); } };
      overlay.querySelector('.tle-onb-next').onclick = () => { if (last) finish(); else { step++; render(); } };
    }
    render();
    document.body.appendChild(overlay);
  }
  // 供需要時手動重看（不寫入完成旗標以外的東西）
  window.TLE_showOnboarding = showOnboarding;

  // 首次使用：等首頁渲染後自動顯示；已完成者不再出現
  setTimeout(() => {
    try { if (!localStorage.getItem(ONBOARD_KEY)) showOnboarding(); } catch (e) { /* 無法讀取旗標則不打擾 */ }
  }, 700);
})();
