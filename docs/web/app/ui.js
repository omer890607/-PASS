/*
 * ui.js — 前端視圖層（繁體中文、零第三方相依）
 * 視圖：主畫面／刷題／錯題本／模擬考／能力評分／學習計畫／知識點庫／虛擬題庫／
 *       AI 弱項分析／打包與更新／驗證紀錄／來源稽核／關於
 * 資料流：作答／錯因／計分一律走 API 並落後端紀錄；僅「刷題接續位置」這種純 UI 狀態存 localStorage
 * （tle_practice_progress_v1），不寫 records.json、不加後端欄位；導讀開合狀態亦用 localStorage 記住。
 */
'use strict';
(function () {
  const T = window.T;
  const esc = T.esc;
  // 閱讀測驗文章（伺服器送來的分段物件）；沒有文章時回空字串
  const psgBlock = (p, open) => p && Array.isArray(p.paras) && p.paras.length ? `<details class="pe-psg"${open ? ' open' : ''}><summary>閱讀文章${p.qnos && p.qnos.length ? `（第 ${esc(String(p.qnos[0]))}–${esc(String(p.qnos[p.qnos.length - 1]))} 題共用）` : ''}</summary>${p.paras.map(x => x.h ? `<h4>${esc(x.text)}</h4>` : `<p>${esc(x.text)}</p>`).join('')}</details>` : '';
  const subjName = sid => (T.state.scoring?.subjects?.[sid]?.name) || sid;
  const subjList = () => Object.entries(T.state.scoring?.subjects || {});
  // 導讀顯示位置：reading_only＝原文導讀只在「導讀版」獨立欄目；all_practice＝原刷題也顯示五層導讀。
  // 工單3：reading_placement 未設定時預設 all_practice（690 全量驗收條件已成就）；
  // 已明確選 reading_only 者不覆寫，仍只在導讀版顯示。
  const readingInPractice = () => (T.state.settings?.reading_placement ?? 'all_practice') === 'all_practice';
  function officialShort(op) {
    if (!op) return '<span class="muted">舊紀錄</span>';
    if (op.status === 'pass') return '<span class="chip sel">官方及格</span>';
    if (op.status === 'fail') return '<span class="chip amber">官方不及格</span>';
    if (op.status === 'missing_rule') return '<span class="chip amber">官方設定 MISSING</span>';
    return '<span class="muted">資料不足</span>';
  }
  window.VIEWS = window.VIEWS || {};
  const navOrder = [];
  function reg(id, label, icon, render) {
    navOrder.push({ id, label, icon });
    window.VIEWS[id] = { id, label, icon, render };
  }
  function emptyState(title, detail) {
    return `<div class="card empty-state"><div class="section-title">${esc(title)}</div><p class="muted">${esc(detail)}</p></div>`;
  }
  function statBox(label, value, sub) {
    return `<div class="card stat-mini"><div class="muted">${esc(label)}</div><div class="stat-value">${esc(value)}</div><div class="muted">${esc(sub || '')}</div></div>`;
  }
  function pctText(n) { return Number.isFinite(Number(n)) ? (Number(n) * 100).toFixed(1) + '%' : '—'; }
  function groundingHtml(q) {
    const list = Array.isArray(q.grounding) ? q.grounding : [];
    if (!list.length) return '<div class="muted" style="margin-top:8px">本題尚無可點開的依據連結；變體題答案唯一性說明：' + esc(q.answer_uniqueness_note || '待人工補充依據') + '</div>';
    return `<div class="grounding-box"><b>依據（AI 變體題參考來源；非官方試題原文）</b><ul>${list.map(g => `<li>
      ${g.article ? `<span class="chip amber">${esc(g.article)}</span>` : ''}
      ${g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.title || '開啟依據')}</a>` : `<span>${esc(g.title || '未命名依據')}</span>`}
      ${g.page ? `<span class="muted">｜第 ${esc(g.page)} 頁</span>` : ''}
      ${g.quote ? `<div class="enrich-quote">${esc(g.quote)}</div>` : ''}
    </li>`).join('')}</ul>${q.answer_uniqueness_note ? `<div class="muted">答案唯一性說明：${esc(q.answer_uniqueness_note)}</div>` : ''}</div>`;
  }

  /* ============ F1：刷題頁兩顆摺疊鈕（查看解析 / 查看來源（n）） ============
   * 狀態只放記憶體（foldState.js）：解析鈕與來源鈕各自獨立 key，互不干擾；
   * 不寫 localStorage、不進紀錄檔；導讀版欄目（readingbank）刻意不使用本模組。 */
  const Folds = window.TleFolds
    ? window.TleFolds.createFoldState()
    : (() => { const m = Object.create(null); return { isOpen: k => !!m[k], toggle: k => { m[k] = !m[k]; return !!m[k]; } }; })();

  // F3：選項正下方操作列。純版面產生器在 actionBar.js；事件行為沿用既有 saveProgress/接續提示，不在此改計分邏輯
  const ActionBar = window.TleActionBar || {
    actionBarHtml: opts => {
      const last = !!opts.isLast;
      const note = opts.noteHtml || '';
      return `<div class="action-bar" data-action-bar><div class="action-bar-buttons">` +
        `<button type="button" class="btn btn-primary" id="${opts.nextId || 'qNext'}">${last ? '完成' : '下一題'}</button>` +
        `<button type="button" class="btn btn-ghost" id="${opts.returnId || 'actionExit'}">返回清單</button></div>` +
        (note ? `<div class="action-bar-note">${note}</div>` : '') + `</div>`;
    }
  };
  function answerActionBar(opts) { return ActionBar.actionBarHtml(opts); }
  // 「返回清單」沿用 #pExit 既有行為：不清除進度、回設定卡、掛接續提示條
  function exitPracticeToSetup() {
    window.KEY_ANSWER = false;
    saveProgress();
    const setup = document.getElementById('practiceSetup');
    if (setup) setup.style.display = 'block';
    const banner = document.getElementById('practiceBanner');
    if (banner) banner.style.display = 'none';
    const root = document.getElementById('practiceRoot');
    if (root) root.style.display = 'none';
    mountResumeBanner();
  }
  function bindPracticeActionExit(id) {
    const el = document.getElementById(id || 'actionExit');
    if (el) el.onclick = exitPracticeToSetup;
  }

  // 法條 citation 文字：81 條官方題 citation 無 label，僅有 law＋article（article 已含「第X條」），組成完整名稱，避免渲染成空彈
  function citeLabel(c) {
    if (!c) return '法條出處';
    if (c.label) return c.label;
    if (c.law && c.article) return `${c.law}${c.article}`;
    return c.law || c.article || '法條出處';
  }
  // 作答後隱藏答前來源摺疊（:src-pre），避免與答後 :src 摺疊同屏重複；只隱藏 DOM、不刪 Folds 記憶體，renderQ 重建卡片時自然恢復
  function hidePreAnswerSourceFold(q) {
    const btn = document.querySelector(`[data-fold-toggle="${CSS.escape(q.id + ':src-pre')}"]`);
    const box = btn ? btn.closest('.fold-box') : null;
    if (box) box.style.display = 'none';
  }

  // 統一摺疊外殼；bodyHtml 由呼叫端傳入「既有原樣 HTML」，本層只包容器、不改寫引文／連結／標籤文字
  function foldShell(opts) {
    const { key, label, count = 0, badgeHtml = '', bodyHtml = '', disabled = false, noSourceText = '此題無外部來源' } = opts;
    const open = Folds.isOpen(key);
    const labelText = disabled ? noSourceText : `${open ? '收起' : '查看'}${label}${count ? `（${count}）` : ''}`;
    const btnAttr = disabled ? 'disabled' : `data-fold-toggle="${esc(key)}" aria-expanded="${open}"`;
    return `<div class="fold-box${open ? ' open' : ''}">
      <button type="button" class="fold-toggle" ${btnAttr}>
        <span class="fold-toggle-label" data-label="${esc(label)}" data-count="${count}">${labelText}</span>
        ${badgeHtml}
      </button>
      <div class="fold-body"><div class="fold-body-inner"><div class="fold-body-content">${bodyHtml}</div></div></div>
    </div>`;
  }
  // 綁定摺疊鈕：只切換記憶體狀態與 class；平滑展開由 CSS grid-template-rows 過渡處理
  function bindFolds(rootEl) {
    (rootEl || document).querySelectorAll('[data-fold-toggle]').forEach(btn => {
      btn.onclick = () => {
        const key = btn.dataset.foldToggle;
        const open = Folds.toggle(key);
        const box = btn.closest('.fold-box');
        box.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
        const lab = btn.querySelector('.fold-toggle-label');
        // dataset.count 是字串，"0" 為 truthy；須轉 Number 判定，否則切過的摺疊鈕會誤顯示「（0）」
        if (lab) {
          const n = Number(lab.dataset.count);
          lab.textContent = `${open ? '收起' : '查看'}${lab.dataset.label}${n ? `（${n}）` : ''}`;
        }
      };
    });
  }
  // 來源狀態徽章：全實查／含推論／無來源，沿用既有 reading-tag 配色
  function sourceBadgeHtml(st) {
    if (!st) return '';
    return st.count === 0
      ? '<span class="reading-tag missing">無來源</span>'
      : `<span class="reading-tag ${st.badge}">${st.label}</span>`;
  }
  // 真題題目頁（答前）來源區摺疊；questionSourceLine 原輸出原樣保留（文字與連結一字不改）。
  // 無外部來源時按鈕 disabled；既有的紅色「來源待補」警示不藏，直接常駐在按鈕下方。
  function practiceSourceFold(q) {
    const st = window.TleSourceStatus ? window.TleSourceStatus.questionStatus(q) : { count: 0, badge: 'missing', label: '無來源' };
    if (st.count === 0) {
      return `<div class="fold-box">
        <button type="button" class="fold-toggle" disabled>
          <span class="fold-toggle-label">此題無外部來源</span>
          <span class="reading-tag missing">無來源</span>
        </button>
        <div class="fold-body-content" style="padding:2px 14px 10px">${questionSourceLine(q)}</div>
      </div>`;
    }
    return foldShell({
      key: q.id + ':src-pre', label: '來源', count: st.count,
      badgeHtml: sourceBadgeHtml(st), disabled: false, bodyHtml: questionSourceLine(q)
    });
  }

  /* ============ 工單2：題級重點徽章（高頻重點／常考／冷考） ============ */
  const PRIO = { loaded: false, qmap: {}, vmap: {}, meta: {}, disclaimer: '依113–115歷屆統計，非官方預測' };
  async function ensurePrioLoaded() {
    if (PRIO.loaded) return;
    try {
      const r = await T.api('GET', '/api/question-priority');
      PRIO.qmap = r.question_map || {};
      PRIO.vmap = r.variant_map || {};
      PRIO.meta = r.tier_meta || {};
      if (r.disclaimer) PRIO.disclaimer = r.disclaimer;
    } catch (e) { /* 離線或端點缺失時保持空集合，不阻斷刷題 */ }
    PRIO.loaded = true;
  }
  // 變體題先查 variant_map，缺時退回 base_question 對母題層級；真題直接查 question_map
  function priorityTier(q, isVariant) {
    if (isVariant) return PRIO.vmap[q.id] || (q.base_question ? PRIO.qmap[q.base_question] : null) || null;
    return PRIO.qmap[q.id] || null;
  }
  function priorityBadgeHtml(q, isVariant) {
    const tier = priorityTier(q, isVariant);
    if (!tier) return '';
    const label = PRIO.meta[tier]?.tier_label || tier;
    return `<div class="prio-row">
      <span class="prio-badge prio-${tier.replaceAll('_', '-')}">${esc(label)}</span>
      <span class="prio-note">${esc(PRIO.disclaimer)}</span>
    </div>`;
  }

  /* ============ F2：英語單詞本前端狀態與題目點詞標記 ============ */
  const WB = { map: new Map(), loaded: false };
  async function wbEnsureLoaded(force) {
    if (WB.loaded && !force) return;
    try {
      const r = await T.api('GET', '/api/wordbook');
      WB.map = new Map((r.words || []).map(w => [w.word, w]));
    } catch (e) { /* 離線時保持空集合，不阻斷刷題 */ }
    WB.loaded = true;
  }
  // 英文句子轉成可點詞 span：只在合法詞外包標籤，原文標點與空白保留不變
  function renderEnTokens(text, contextSentence, qid) {
    if (!window.TleTokens || !text) return esc(text || '');
    const out = []; let cursor = 0;
    const re = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g; let m;
    while ((m = re.exec(text))) {
      out.push(esc(text.slice(cursor, m.index)));
      const surface = m[0].replace(/[‘’]/g, "'");
      const key = surface.toLowerCase();
      out.push(`<span class="en-tok${WB.map.has(key) ? ' marked' : ''}" data-tok="${esc(key)}" data-ctxsent="${esc(contextSentence || '')}" data-qid="${esc(qid || '')}">${esc(surface)}</span>`);
      cursor = re.lastIndex;
    }
    out.push(esc(text.slice(cursor)));
    return out.join('');
  }
  // 資料載入後補上既有題面的標記 class（非同步，不影響作答）
  function wbRefreshMarks(rootEl) {
    (rootEl || document).querySelectorAll('.en-tok').forEach(sp => sp.classList.toggle('marked', WB.map.has(sp.dataset.tok)));
  }
  function wireWordbookTokens(rootEl, q) {
    if (!q || q.subject !== 'english' || !rootEl) return;
    rootEl.querySelectorAll('.en-tok').forEach(sp => {
      sp.onclick = (ev) => { ev.stopPropagation(); ev.preventDefault(); wbToggleToken(sp, q); };
    });
  }
  async function wbToggleToken(sp, q) {
    const key = sp.dataset.tok;
    const sentence = sp.dataset.ctxsent || q.stem || '';
    if (WB.map.has(key)) {
      const r = await T.api('POST', '/api/wordbook/remove', { word: key }).catch(() => null);
      if (r && r.ok) { WB.map.delete(key); wbRefreshMarks(sp.closest('#practiceRoot') || document); T.toast('已移出英語單詞本'); }
    } else {
      const r = await T.api('POST', '/api/wordbook/add', { word: key, qid: q.id, sentence }).catch(() => null);
      if (r && r.ok) { WB.map.set(key, r.entry); wbRefreshMarks(sp.closest('#practiceRoot') || document); T.toast('已加入英語單詞本'); }
    }
  }

  document.addEventListener('click', e => {
    const g = e.target.closest('[data-goto]');
    if (g) T.goto(g.dataset.goto, g.dataset.param);
    const cp = e.target.closest('[data-copy]');
    if (cp) { navigator.clipboard?.writeText(cp.dataset.copy); T.toast('已複製'); }
  });

  function card(title, inner, extra) {
    return `<div class="card" ${extra || ''}><div class="section-title">${title}</div>${inner}</div>`;
  }
  function bar(pct, cls) {
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    return `<div class="bar ${cls || ''}"><i style="width:${v}%"></i></div>`;
  }

  /* ================= 1. v0.4 一頁指揮艙 ================= */
  /* ================= 2. 刷題引擎 ================= */
  const P = { ids: [], meta: {}, i: 0, mode: 'all', param: '', source: 'official', ratio: 70, answered: false, enrichBox: null, enrichEl: null, note: '',
    // 任務 B：刷題接續 UI 狀態（只存 localStorage，不寫 records.json、不加後端欄位；單題／知識點單題練習不記）
    answeredQids: [], startedAt: null, resumed: false, lastView: null, finished: false };
  function shuffleCopy(arr) {
    const copy = [...(arr || [])];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  // 混合練習依各科模擬題量配置；變體池不足時由真題補足，並把實際比例顯示給使用者。
  function planMixedDeck(officialQuestions, variantQuestions, officialRatio) {
    const officialPoolBySubject = {};
    const variantPoolBySubject = {};
    for (const q of officialQuestions || []) (officialPoolBySubject[q.subject] ||= []).push(q);
    for (const q of variantQuestions || []) (variantPoolBySubject[q.subject] ||= []).push(q);
    const ids = [];
    const meta = {};
    let officialCount = 0;
    let variantCount = 0;
    let variantShortfall = 0;
    const breakdown = [];
    for (const [sid, subjectConfig] of subjList()) {
      const target = Number(subjectConfig.mock_count) || 0;
      if (!target) continue;
      const officialTarget = Math.round(target * Number(officialRatio) / 100);
      const variantTarget = target - officialTarget;
      const selectedVariants = shuffleCopy(variantPoolBySubject[sid] || []).slice(0, variantTarget);
      const officialNeed = target - selectedVariants.length;
      const selectedOfficial = shuffleCopy(officialPoolBySubject[sid] || []).slice(0, officialNeed);
      for (const q of selectedVariants) { ids.push(q.id); meta[q.id] = { source: 'variant' }; }
      for (const q of selectedOfficial) { ids.push(q.id); meta[q.id] = { source: 'official' }; }
      officialCount += selectedOfficial.length;
      variantCount += selectedVariants.length;
      variantShortfall += Math.max(0, variantTarget - selectedVariants.length);
      breakdown.push({ subject: sid, target, official: selectedOfficial.length, variant: selectedVariants.length, variantTarget });
    }
    const combined = shuffleCopy(ids);
    const total = officialCount + variantCount;
    return {
      ids: combined,
      meta,
      officialCount,
      variantCount,
      total,
      variantRatio: total ? variantCount / total * 100 : 0,
      officialRatioActual: total ? officialCount / total * 100 : 0,
      breakdown,
      variantShortfall
    };
  }
  async function resolveIds(mode, param, source, ratio) {
    const meta = {};
    if (source === 'variant') {
      const r = await T.api('GET', '/api/variant/questions');
      r.questions.forEach(q => meta[q.id] = { source: 'variant' });
      return { ids: r.questions.map(q => q.id), meta, note: r.questions.length ? '' : '尚未載入變體題庫' };
    }
    if (source === 'mixed') {
      if (T.state.settings.allow_variants !== true) {
        const off = await T.api('GET', '/api/questions');
        const offIds = off.questions.map(q => q.id);
        offIds.forEach(id => meta[id] = { source: 'official' });
        return { ids: offIds, meta, note: '目前未啟用「允許 AI 變體進入混合練習」；本輪只顯示真題，正式模擬考仍只採真題。' };
      }
      const [off, vart] = await Promise.all([
        T.api('GET', '/api/questions'),
        T.api('GET', '/api/variant/questions')
      ]);
      if (!vart.questions?.length) {
        const offIds = off.questions.map(q => q.id);
        offIds.forEach(id => meta[id] = { source: 'official' });
        return { ids: offIds, meta, note: '尚未載入變體題庫，本輪先只顯示真題；待變體資料載入後才可混合。' };
      }
      const officialRatio = Number(ratio) || 70;
      const plan = planMixedDeck(off.questions || [], vart.questions || [], officialRatio);
      Object.assign(meta, plan.meta);
      if (!plan.ids.length) return { ids: [], meta, note: '目前沒有可混合的題目。' };
      const shortfallNote = plan.variantShortfall > 0
        ? `；變體池不足 ${plan.variantShortfall} 題，已由真題補足`
        : '';
      const note = `混合練習：本次實際真題 ${plan.officialCount} 題＋變體 ${plan.variantCount} 題（變體 ${plan.variantRatio.toFixed(1)}%、真題 ${plan.officialRatioActual.toFixed(1)}%）${shortfallNote}；變體答案不計入真題能力分。`;
      return { ids: plan.ids, meta, note, plan };
    }
    let ids = [];
    if (mode === 'review') { const r = await T.api('GET', '/api/srs/today'); ids = r.items.map(x => x.questionId); }
    else if (mode === 'reviewcap') { const r = await T.api('GET', '/api/srs/today'); ids = r.items.map(x => x.questionId).slice(0, Math.max(1, Number(param) || 20)); }
    else if (mode === 'mistakes') { const r = await T.api('GET', '/api/mistakes'); ids = r.items.map(x => x.questionId); }
    else if (mode === 'queue') { const r = await T.api('GET', '/api/plan'); ids = r.queue.buckets[param]?.items || []; }
    else if (mode === 'list') ids = String(param || '').split(',').map(x => x.trim()).filter(Boolean); // v1.9 衝刺組題：只決定出題順序，作答仍走 /api/answer
    else if (mode === 'single') ids = [param];
    else if (mode === 'kp') { const r = await T.api('GET', '/api/questions'); ids = (r.questions || []).filter(q => (q.kp || []).includes(param)).map(q => q.id); }
    else {
      const r = await T.api('GET', '/api/questions', { subject: param || '', priority: 1 });
      ids = r.questions.map(q => q.id);
      if (r.priority) {
        meta._priority_note = `優先刷答錯＋新題 ${r.priority_count} 題（依知識點交錯）；已答對 ${r.deferred_count} 題墊底，跑完優先層才會再出現。`;
      }
    }
    ids.forEach(id => meta[id] = { source: 'official' });
    return { ids, meta, note: meta._priority_note || '' };
  }
  /* ===== 刷題進度接續：純 UI 狀態存 localStorage；作答結果仍只走 POST /api/answer，不動 records.json ===== */
  const PROGRESS_KEY = 'tle_practice_progress_v1';
  const LAST_VIEW_KEY = 'tle_practice_last_view_v1';
  const PROGRESS_ELIGIBLE_MODES = new Set(['all', 'review', 'mistakes', 'queue']);
  function progressEligible() {
    if (P.finished) return false;
    if (!Array.isArray(P.ids) || !P.ids.length) return false;
    if (['variant', 'mixed'].includes(P.source)) return true;
    return PROGRESS_ELIGIBLE_MODES.has(P.mode);
  }
  function fmtProgressTime(ts) {
    if (!ts) return '—';
    const d = new Date(ts); const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function progressSnapshot() {
    if (!progressEligible()) return null;
    return {
      version: 1,
      source: P.source,
      subject: P.mode === 'all' ? (P.param || '') : null,
      mode: P.mode, ratio: P.ratio, param: P.param || '',
      ids: P.ids.slice(), meta: P.meta || {}, i: P.i,
      answeredQids: (P.answeredQids || []).slice(),
      startedAt: P.startedAt || Date.now(), savedAt: Date.now()
    };
  }
  function saveProgress() {
    try { const snap = progressSnapshot(); if (snap) localStorage.setItem(PROGRESS_KEY, JSON.stringify(snap)); } catch (e) { /* 儲存被拒絕不阻斷作答 */ }
  }
  function clearProgress() {
    try { localStorage.removeItem(PROGRESS_KEY); localStorage.removeItem(LAST_VIEW_KEY); } catch (e) {}
  }
  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || !Array.isArray(s.ids) || !s.ids.length) return null;
      if (!Number.isInteger(s.i) || s.i < 0 || s.i >= s.ids.length) return null;
      return s;
    } catch (e) { return null; }
  }
  function saveLastView(view) { try { if (view) localStorage.setItem(LAST_VIEW_KEY, JSON.stringify(view)); } catch (e) {} }
  function loadLastView() { try { const raw = localStorage.getItem(LAST_VIEW_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  function clearLastView() { try { localStorage.removeItem(LAST_VIEW_KEY); } catch (e) {} }
  function progressModeLabel(mode, source) {
    if (source === 'variant') return '只練 AI 變體';
    if (source === 'mixed') return '混合：真題＋變體';
    return ({ all: '全部真題', review: '今日待複習（SRS）', mistakes: '錯題本', queue: '學習佇列', list: '衝刺組題', reviewcap: '今日複習' })[mode] || mode;
  }
  async function startPractice(mode, param, source, ratio) {
    P.mode = mode || 'all'; P.param = param || ''; P.source = source || 'official'; P.ratio = Number(ratio) || 70; P.i = 0; P.enrichBox = null; P.enrichEl = null;
    P.answeredQids = []; P.startedAt = Date.now(); P.resumed = false; P.lastView = null; P.finished = false; clearLastView();
    const resolved = await resolveIds(P.mode, param, P.source, P.ratio);
    P.ids = resolved.ids || []; P.meta = resolved.meta || {}; P.note = resolved.note || '';
    const root = document.getElementById('practiceRoot');
    const banner = document.getElementById('practiceBanner');
    document.getElementById('practiceSetup').style.display = 'none';
    banner.style.display = P.note ? 'block' : 'none';
    banner.textContent = P.note || '';
    root.style.display = 'block';
    jumpPracticeTop();
    if (!P.ids.length) { root.innerHTML = '<div class="card">目前沒有符合條件的題目。</div>'; return; }
    await renderQ();
    saveProgress(); // 新輪開始即登記；單題／知識點單題（ineligble）內部不寫，也不覆蓋既有進度
  }
  function acceptedKeys(q) {
    if (q && q.all_correct === true) return Object.keys(q.options || {}).filter(k => q.options?.[k]);
    if (Array.isArray(q.answer_accept) && q.answer_accept.length) return q.answer_accept;
    return [q && q.answer].filter(Boolean);
  }
  function questionSourceLine(q) {
    const s = q.source || {};
    const has = !!(s.url || s.pdf || s.has_provenance);
    if (!has) return `<div class="src-line"><span class="badge badge-danger">來源待補（此題不進模擬考配題）</span></div>`;
    const label = `${s.year || q.year || '—'}年・${esc(subjName(s.subject || q.subject)) || ''}・第${s.no || q.no || '—'}題` +
      (s.pdf ? `｜官方試題 PDF${s.page ? ' 第' + s.page + '頁' : ''}` : '');
    return `<div class="src-line">${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${label}</a>` : `<span class="muted">${label}</span>`}</div>`;
  }
  function enrichCtx() {
    return {
      api: { get: p => T.api('GET', p), post: (p, b) => T.api('POST', p, b) },
      getQuestion: async id => T.api('GET', '/api/questions/' + encodeURIComponent(id)),
      brand: T.state.brand,
      isOnline: navigator.onLine,
      serverAvailable: T.state.enrichAvailable !== false,
      statusMessage: T.state.enrichStatusMessage || ''
    };
  }
  async function waitEnrichReady() {
    for (let n = 0; n < 30 && !window.Enrich; n++) await new Promise(r => setTimeout(r, 50));
  }
  // 工單1：EnrichBox 第三顆摺疊（預設收合），body 內留掛載點；Folds 為記憶體狀態、不寫 localStorage
  function enrichFoldHtml(q) {
    return foldShell({
      key: q.id + ':enrich',
      label: '線上補強・來源查證',
      bodyHtml: '<div id="enrichMount"></div>'
    });
  }
  // 把 Enrich 元件掛進摺疊 body；首次建立實例，之後把持久 enrich 盒移進新摺疊，保留實例與記憶體
  async function ensureEnrichMounted(q) {
    if (P.currentSource === 'variant') return; // AI 變體無此模組、不顯示摺疊鈕
    const mount = document.getElementById('enrichMount');
    if (!mount) return;
    await waitEnrichReady();
    if (!(window.Enrich && typeof window.Enrich.mount === 'function')) return;
    try {
      if (!P.enrichBox) {
        P.enrichBox = window.Enrich.mount(mount, enrichCtx());
        P.enrichEl = P.enrichBox && P.enrichBox.el;
      } else if (P.enrichEl && mount !== P.enrichEl) {
        mount.replaceWith(P.enrichEl);
      }
      if (P.enrichBox) window.Enrich.onQuestionFocus(q);
    } catch (e) {
      mount.innerHTML = '<div class="muted">補強模組暫時無法載入，基本刷題功能不受影響。</div>';
    }
  }
  function jumpPracticeTop() {
    // 換題時先把視窗置回題幹上方；使用即時定位，避免新題已載入仍停留在上一題底部。
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function scrollPracticeTop() {
    requestAnimationFrame(() => {
      const el = document.getElementById('qStem') || document.querySelector('#practiceRoot .card');
      if (!el) { window.scrollTo({ top: 0, behavior: 'auto' }); return; }
      const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
      window.scrollTo({ top: y, behavior: 'auto' });
    });
  }
  async function renderQ(opts) {
    const resume = !!(opts && opts.resume);
    window.KEY_ANSWER = !resume; P.answered = resume; P.causeSaved = resume; P.causeSkipped = resume;
    const root = document.getElementById('practiceRoot');
    const currentId = P.ids[P.i];
    P.currentSource = P.meta[currentId]?.source || 'official';
    let q;
    try {
      q = P.currentSource === 'variant'
        ? await T.api('GET', '/api/variant/questions/' + encodeURIComponent(currentId))
        : await T.api('GET', '/api/questions/' + encodeURIComponent(currentId));
    } catch (e) {
      if (!resume) throw e;
      // 接續時發現舊題已不在題庫：丟棄這筆 UI 進度並回到設定卡，不讓畫面停在空白
      P.finished = true; clearProgress();
      document.getElementById('practiceSetup').style.display = 'block';
      root.style.display = 'none';
      T.toast('上次進度的題目已不存在，已重置為新開始。', 'err');
      return;
    }
    const optKeys = ['A', 'B', 'C', 'D'];
    const badge = P.currentSource === 'variant'
      ? '<span class="chip variant-chip">本題為 AI 變體，非官方試題</span>'
      : (q.is_variant ? '<span class="chip amber">AI 變體題</span>' : '');
    const sourceBlock = P.currentSource === 'variant'
      ? `<div class="src-line variant-meta">變體來源：${esc(subjName(q.subject))}｜${esc(q.knowledge_tag || '未標註知識點')}${q.year_context ? '｜' + esc(q.year_context) : ''}</div>${groundingHtml(q)}`
      : practiceSourceFold(q); // F1：真題答前來源區預設收合（來源文字與連結原樣保留在 body）
    await ensurePrioLoaded(); // 先載入題級層級對照，卡面徽章才會在首次渲染就顯示
    root.innerHTML = `
      <div class="card">
        <div class="row spread">
          <span class="muted">第 ${P.i + 1} / ${P.ids.length} 題 · ${esc(subjName(q.subject))}${q.year ? ' · ' + q.year + '年' : ''}${P.currentSource === 'variant' ? ' · 變體獨立計分' : ''}</span>
          <span class="row">
            ${badge}
            ${q.human_pending || q.state === 'needs_human_review' ? '<span class="badge badge-danger">待人工確認｜可練習、不計分</span>' : ''}
            <button class="btn btn-ghost btn-sm" id="pExit">結束練習</button>
          </span>
        </div>
        ${priorityBadgeHtml(q, P.currentSource === 'variant')}
        ${sourceBlock}
        ${psgBlock(q.passage, true)}
        <p id="qStem" style="font-size:16px;margin:14px 0">${q.subject === 'english' ? renderEnTokens(q.stem, q.stem, q.id) : esc(q.stem)}</p>
        <div id="optBox">${optKeys.map(k => `<button class="option" data-k="${k}"><span class="key">${k}</span><span>${q.subject === 'english' ? renderEnTokens(q.options?.[k] || '', q.options?.[k] || '', q.id) : esc(q.options?.[k] || '')}</span></button>`).join('')}</div>
        <div id="reveal"></div>
        ${P.currentSource === 'variant'
          ? '<div class="muted" style="margin-top:12px">AI 變體題獨立計分，不呼叫官方來源補強，也不寫入真題進度。</div>'
          : '<div class="dev-only" style="margin-top:12px">' + enrichFoldHtml(q) + '</div>'}
      </div>`;
    root.querySelector('#pExit').onclick = exitPracticeToSetup; // F3：與答後「返回清單」共用同一行為
    root.querySelectorAll('.option').forEach(b => { if (!resume) b.onclick = () => chooseOption(b.dataset.k, q); });
    // F2：英語題掛點詞事件；F1：答前來源摺疊鈕事件；單詞本快取載入後補標記
    wireWordbookTokens(root, q);
    bindFolds(root);
    wbEnsureLoaded().then(() => wbRefreshMarks(root));
    scrollPracticeTop();
    if (resume) { await showResumeReveal(q); return; }
    // 工單1：真題把 Enrich 掛進第三摺疊 body；AI 變體 ensureEnrichMounted 內直接 return（無摺疊鈕）
    await ensureEnrichMounted(q);
  }
  function lockOptionsImmediately(k, q, accepted) {
    document.querySelectorAll('#optBox .option').forEach(b => {
      b.disabled = true;
      if (accepted.includes(b.dataset.k)) b.classList.add('correct');
      else if (b.dataset.k === k) b.classList.add('wrong');
    });
  }
  async function chooseOption(k, q) {
    if (P.answered) return;
    if (P.currentSource === 'variant') return chooseVariant(k, q);
    const accepted = acceptedKeys(q);
    lockOptionsImmediately(k, q, accepted);
    // v0.6：真題答錯也立刻送出並顯示解析；錯因改為解析下方選填補記。
    await submitAnswer(k, q, null);
  }
  async function chooseVariant(k, q) {
    if (P.answered) return;
    P.answered = true; window.KEY_ANSWER = false;
    const res = await T.api('POST', '/api/variant/answer', { questionId: q.id, pick: k });
    if (!P.answeredQids.includes(q.id)) P.answeredQids.push(q.id);
    if (progressEligible()) saveLastView({ qid: q.id, pick: k, ok: !!res.ok, accepted: res.accepted_answers || [], source: 'variant' });
    saveProgress();
    document.querySelectorAll('#optBox .option').forEach(b => {
      b.disabled = true;
      if ((res.accepted_answers || []).includes(b.dataset.k)) b.classList.add('correct');
      else if (b.dataset.k === k && !res.ok) b.classList.add('wrong');
    });
    const acc = res.accuracy || {};
    const rate = acc.accuracy === null || acc.accuracy === undefined ? '—' : acc.accuracy + '%';
    const variantIsLast = P.i + 1 >= P.ids.length;
    document.getElementById('reveal').innerHTML = `
      <div class="reveal">
        ${answerActionBar({ nextId: 'qNext', isLast: variantIsLast, returnId: 'actionExit', noteHtml: esc('本題為 AI 變體，非官方試題；答案僅列入變體獨立正確率。') })}
        <div class="row spread"><b style="color:${res.ok ? 'var(--ok)' : 'var(--danger)'}">${res.ok ? '變體題答對 ✓' : '變體題答錯 ✕'}</b>
          <span class="muted">變體獨立統計：作答 ${acc.attempts || 0}｜正確率 ${rate}｜平均難度 ${acc.avg_difficulty ?? '—'}</span></div>
        <p style="margin:10px 0"><b>參考解析：</b>${esc(res.explanation || '本題為 AI 變體，無官方詳解；依據見下方連結。')}</p>
        ${res.answer_uniqueness_note ? `<p class="muted" style="margin:6px 0"><b>答案唯一性說明：</b>${esc(res.answer_uniqueness_note)}</p>` : ''}
        ${groundingHtml(q)}
        ${!res.explanation ? '<div class="muted">AI 變體題不顯示官方真題詳解；下方既有依據連結保留，供比對知識點使用。</div>' : ''}
      </div>`;
    document.getElementById('qNext').onclick = () => {
      if (P.i + 1 >= P.ids.length) { document.getElementById('reveal').innerHTML = '<div class="reveal card">變體練習完成！變體正確率僅顯示在 AI 變體題庫頁，不進真題能力分。</div>'; window.KEY_ANSWER = false; P.finished = true; clearProgress(); return; }
      jumpPracticeTop();
      P.i++;
      saveProgress();
      renderQ();
    };
    bindPracticeActionExit('actionExit');
  }
  function optionalCausePanelHtml() {
    const causes = T.state.scoring.error_causes || [];
    return `<div class="cause-optional">
      <div class="muted"><b>這題錯在哪？</b>（選填，點一下就好；不選也可以直接下一題）</div>
      <div class="cause-pick">${causes.map(c => `<button class="cause-btn" data-cause-optional="${c.id}"><b>${c.label}</b><div class="muted" style="font-size:12px">${esc(c.advice || '')}</div></button>`).join('')}</div>
      <div class="row" style="gap:8px;align-items:center"><button class="btn btn-ghost btn-sm" id="causeSkip">略過</button><span id="causeResult" class="muted"></span></div>
    </div>`;
  }
  function causeLabel(id) {
    return (T.state.scoring.error_causes || []).find(c => c.id === id)?.label || id;
  }
  async function supplementCause(cause, q, btn) {
    if (P.causeSaved || P.causeSkipped) return;
    P.causeSaved = true;
    try {
      await T.api('POST', '/api/answer/cause', { questionId: q.id, cause });
      document.querySelectorAll('[data-cause-optional]').forEach(b => {
        b.disabled = true;
        if (b === btn) b.classList.add('sel'); else b.classList.remove('sel');
      });
      const skip = document.getElementById('causeSkip'); if (skip) skip.disabled = true;
      const note = document.getElementById('causeResult');
      if (note) note.textContent = '已補記：' + causeLabel(cause);
    } catch (e) {
      P.causeSaved = false;
      T.toast('錯因補記失敗，不影響本題前進。', 'err');
    }
  }
  function skipCause() {
    P.causeSkipped = true; P.causeSaved = true;
    document.querySelectorAll('[data-cause-optional]').forEach(b => b.disabled = true);
    const skip = document.getElementById('causeSkip'); if (skip) skip.disabled = true;
    const note = document.getElementById('causeResult');
    if (note) note.textContent = '已略過；仍可直接下一題。';
  }
  async function toggleInlineMap(q) {
    const host = document.getElementById('qInlineMapHost');
    const btn = document.getElementById('qInlineMapBtn');
    if (!host || !btn) return;
    if (host.dataset.expanded === '1') {
      host.innerHTML = ''; host.dataset.expanded = '0'; btn.textContent = '看導圖';
      return;
    }
    btn.textContent = '載入中…';
    try {
      const [kres, qres] = await Promise.all([T.api('GET', '/api/kps'), T.api('GET', '/api/questions')]);
      const kpId = (q.kp || [])[0];
      const kp = (kres.items || []).find(x => x.id === kpId);
      if (!kp) {
        host.innerHTML = '<div class="muted">本題尚無可展開的知識點導圖。</div>';
        btn.textContent = '看導圖';
        return;
      }
      const sentences = (kp.summary || '').split(/[；;。]/).filter(Boolean);
      const qs = (qres.questions || []).filter(x => (x.kp || []).includes(kpId));
      host.innerHTML = `<div class="map-wrap inline-map-wrap"><div class="section-title">題內導圖：${esc(kp.title)}</div>${svgMap(kp, sentences, qs)}</div>`;
      host.dataset.expanded = '1';
      btn.textContent = '收合導圖';
      host.querySelectorAll('[data-mapq]').forEach(b => b.onclick = () => T.goto('practice', 'single:' + b.dataset.mapq));
    } catch (e) {
      host.innerHTML = '<div class="muted">導圖載入失敗，基本作答不受影響。</div>';
      btn.textContent = '看導圖';
    }
  }
  function readingTagBadge(tag) {
    const value = tag || '';
    const cls = value === '實查' ? 'verified'
      : value === '推論' ? 'inference'
      : value === '背景常識' ? 'common'
      : value === '查無來源' ? 'missing' : 'unknown';
    return value ? `<span class="reading-tag ${cls}">${esc(value)}</span>` : '';
  }
  function readingIsPrimarySource(s) {
    if (!s || !s.url) return false;
    const host = (s.url || '').replace(/^https?:\/\//i, '').split('/')[0].toLowerCase();
    return /(^|\.)(law\.moj\.gov\.tw|tad\.gov\.tw|unesco\.org|moc\.gov\.tw|penghu-nsa\.gov\.tw|taiwan\.net\.tw|sinica\.edu\.tw|nationalmuseum\.gov\.ph|nhcp\.gov\.ph|taoyuan-airport\.com)$/.test(host);
  }
  function readingSourceList(sources) {
    if (!Array.isArray(sources) || !sources.length) return '';
    const items = sources.map(s => {
      if (typeof s === 'string') return `<li class="reading-source-row"><span>${esc(s)}</span></li>`;
      const label = s.title || s.label || s.url || '來源';
      const primary = readingIsPrimarySource(s);
      const officialPdf = /register-exam\.tad\.gov\.tw/i.test(s.url || '');
      const badges = `${primary ? '<span class="reading-source-pri">一級來源</span>' : ''}${officialPdf ? '<span class="reading-source-pri official-pdf">官方解答 PDF</span>' : ''}`;
      const meta = [s.publisher || s.publisher_name, s.retrieved ? `取回日期：${s.retrieved}` : ''].filter(Boolean).join('｜');
      const link = s.url
        ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`
        : `<span>${esc(label)}</span>`;
      return `<li class="reading-source-row ${primary || officialPdf ? 'strong' : ''}">
        <div class="reading-source-head">${badges}${link}</div>
        ${meta ? `<div class="reading-source-meta">${esc(meta)}</div>` : ''}
      </li>`;
    }).join('');
    return `<div class="reading-section"><b>來源連結</b><ul class="reading-source-list">${items}</ul></div>`;
  }
  function readingRelatedList(related) {
    if (!Array.isArray(related) || !related.length) return '';
    const rows = related.filter(x => x && (x.qid || x.questionId)).map(x => {
      const qid = x.qid || x.questionId;
      const reason = x.reason || '';
      return `<button type="button" class="reading-related-chip" data-related-qid="${esc(qid)}" title="${esc(reason)}">${esc(qid)}${reason ? `<span>${esc(reason)}</span>` : ''}</button>`;
    }).join('');
    return rows ? `<div class="reading-section reading-related"><b>這個概念還有 ${related.length} 題</b><div class="reading-related-list">${rows}</div></div>` : '';
  }
  function readingSectionHtml(label, block, extraCls) {
    return `<div class="reading-section ${extraCls || ''}">
      <div class="reading-section-head"><b>${esc(label)}</b>${readingTagBadge(block.tag)}</div>
      <p>${esc(block.text)}</p>
    </div>`;
  }
  async function renderReading(q) {
    const host = document.getElementById('readingHost');
    if (!host) return;
    try {
      const res = await T.api('GET', '/api/readings/' + encodeURIComponent(q.id));
      if (!res.found || !res.reading) { host.innerHTML = ''; return; }
      const r = res.reading;
      if (r.valid === false) {
        host.innerHTML = '<div class="reading-block incomplete"><div class="reading-note">此題導讀尚未完成；原解析仍以上方官方詳解為準。</div></div>';
        return;
      }
      const review = r.needs_review === true || r.confidence === 'low';
      const confLabel = r.confidence === 'high' ? '信心：高'
        : r.confidence === 'medium' ? '信心：中'
        : r.confidence === 'low' ? '信心：低' : '';
      const openKey = 'v06-reading-open:' + q.id;
      const savedOpen = localStorage.getItem(openKey);
      const openAttr = savedOpen === '0' ? '' : 'open';
      const whySections = (r.sections || []).filter(s => s.layer === 'why');
      const backgroundSections = (r.sections || []).filter(s => s.layer === 'background');
      // 第十節逐行結構導讀：位置在白話結論後、為什麼答案前；每段含逐字 stem_ref 與白話解說
      const walkthroughItems = Array.isArray(r.walkthrough) && r.walkthrough.length
        ? r.walkthrough.map(b => `<div class="reading-section walkthrough-section">
            <div class="reading-section-head"><b>逐項結構導讀</b>${readingTagBadge(b.tag)}</div>
            ${b.stem_ref ? `<div class="reading-stem-ref">「${esc(b.stem_ref)}」</div>` : ''}
            <p>${esc(b.text)}</p>
          </div>`).join('')
        : '';
      // 第五層：錯誤選項解析之後、就地展開；同一層多個 block 各自帶標籤（實查／推論），不合併。
      const designSections = (r.sections || []).filter(s => s.layer === 'design');
      const whyTags = [...new Set(whySections.map(b => b.tag).filter(Boolean))];
      const conclusionTag = whyTags.length === 1 ? whyTags[0] : '';
      const trapItems = Array.isArray(r.traps) && r.traps.length
        ? r.traps.map(t => `<li>
            <span class="reading-trap-option">選項 ${esc(t.option || '—')}</span>
            ${readingTagBadge(t.tag)}
            <span>${esc(t.why)}</span>
          </li>`).join('')
        : '';
      host.innerHTML = `<details class="reading-block" ${openAttr}>
        <summary>
          <span class="reading-badge">AI 導讀・非官方解析・僅輔助理解</span>
          ${confLabel ? `<span class="reading-confidence">${esc(confLabel)}</span>` : ''}
          ${review ? '<span class="reading-review">導讀待校對</span>' : ''}
        </summary>
        <div class="reading-body">
          <div class="reading-note">若與上方原解析不一致，一律以原解析為準。</div>
          ${r.conclusion ? `<div class="reading-section"><div class="reading-section-head"><b>白話一句話結論</b>${readingTagBadge(conclusionTag)}</div><p>${esc(r.conclusion)}</p></div>` : ''}
          ${walkthroughItems}
          ${whySections.map(b => readingSectionHtml('為什麼是這個答案', b)).join('')}
          ${backgroundSections.map(b => readingSectionHtml('背景知識', b)).join('')}
          ${trapItems ? `<div class="reading-section"><b>錯誤選項解析</b><ul class="reading-trap-list">${trapItems}</ul></div>` : ''}
          ${designSections.map(b => readingSectionHtml('這題為什麼這樣出', b, 'design-section')).join('')}
          ${readingSourceList(r.sources)}
          ${readingRelatedList(r.related)}
        </div>
      </details>`;
      const details = host.querySelector('details.reading-block');
      if (details) details.addEventListener('toggle', () => { localStorage.setItem(openKey, details.open ? '1' : '0'); });
      host.querySelectorAll('[data-related-qid]').forEach(btn => {
        btn.onclick = () => T.goto('practice', 'single:' + btn.dataset.relatedQid);
      });
    } catch (e) { host.innerHTML = ''; }
  }
  // 官方真題「下一題／完成」共用：換題前存進度；走完最後一題清除接續進度
  function bindOfficialNext() {
    const btn = document.getElementById('qNext'); if (!btn) return;
    btn.onclick = () => {
      if (P.i + 1 >= P.ids.length) {
        document.getElementById('reveal').innerHTML = '<div class="reveal card">本輪完成！可至「主畫面」查看進度。</div>';
        window.KEY_ANSWER = false;
        P.finished = true;
        clearProgress(); // 走完最後一題 → 清除接續進度，下一輪從第 1 題重新開始
        return;
      }
      jumpPracticeTop();
      P.i++;
      saveProgress();
      renderQ();
    };
  }
  // 接續上次進度：不重複 POST 作答，只依題目資料重建已作答的解析面板（選項鎖住、導讀保留）
  async function showResumeReveal(q) {
    const view = loadLastView();
    if (P.currentSource === 'variant') {
      document.querySelectorAll('#optBox .option').forEach(b => b.disabled = true);
      const resumeVariantIsLast = P.i + 1 >= P.ids.length;
      document.getElementById('reveal').innerHTML = `
        <div class="reveal">
          ${answerActionBar({ nextId: 'qNext', isLast: resumeVariantIsLast, returnId: 'actionExit', noteHtml: esc('接續模式不重算變體成績；如需重新作答，請於離開後重新開始本輪。') })}
          <div class="row spread"><b>接續上次變體作答（僅檢視，不重複計分）</b>
            <span class="muted">變體獨立正確率以後端變體題庫頁為準。</span></div>
          <p style="margin:10px 0"><b>參考解析：</b>${esc(q.explanation || '本題為 AI 變體，無官方詳解；依據見下方連結。')}</p>
          ${q.answer_uniqueness_note ? `<p class="muted" style="margin:6px 0"><b>答案唯一性說明：</b>${esc(q.answer_uniqueness_note)}</p>` : ''}
          ${groundingHtml(q)}
        </div>`;
      document.getElementById('qNext').onclick = () => {
        if (P.i + 1 >= P.ids.length) {
          document.getElementById('reveal').innerHTML = '<div class="reveal card">變體練習完成！變體正確率僅顯示在 AI 變體題庫頁。</div>';
          window.KEY_ANSWER = false; P.finished = true; clearProgress(); return;
        }
        jumpPracticeTop(); P.i++; saveProgress(); renderQ();
      };
      bindPracticeActionExit('actionExit');
      return;
    }
    const accepted = acceptedKeys(q);
    const matched = view && view.qid === q.id ? view : null;
    const ok = matched ? !!matched.ok : null;
    const pick = matched ? matched.pick : null;
    document.querySelectorAll('#optBox .option').forEach(b => {
      b.disabled = true;
      if (accepted.includes(b.dataset.k)) b.classList.add('correct');
      else if (pick && ok === false && b.dataset.k === pick) b.classList.add('wrong');
    });
    const answerLabel = accepted.join(' 或 ') || (q.answer || '—');
    const banner = ok === null
      ? '<b>接續上次進度（本題先前已作答，僅重現解析）</b>'
      : `<b style="color:${ok ? 'var(--ok)' : 'var(--danger)'}">${ok ? '答對了 ✓' : '答錯 ✕'}（接續上次作答結果，不重複送出）</b>`;
    const cites = Array.isArray(q.citations) && q.citations.length
      ? `<div class="kp-card"><b>依據（法條出處）</b><ul style="margin:6px 0;padding-left:18px">${q.citations.map(c => `<li><a href="${esc(c.url || '#')}" target="_blank" rel="noopener">${esc(citeLabel(c))}</a></li>`).join('')}</ul></div>`
      : '<div class="muted" style="margin-top:8px">本題解析無引用法條。</div>';
    const mapBtn = (Array.isArray(q.kp) && q.kp.length) ? '<button class="btn btn-ghost btn-sm" id="qInlineMapBtn" data-inline-map>看導圖</button>' : '';
    // F1：接續（錯題本等複習入口沿用同一題卡）也採預設收合；解析與來源兩鈕獨立
    // 來源計數納入伺服器解析後的 q.source（url/pdf/has_provenance）與 citations[].url
    const resumeSources = [];
    if (q.source) resumeSources.push(q.source);
    (q.citations || []).filter(c => c && c.url).forEach(c => resumeSources.push({ url: c.url }));
    const st = window.TleSourceStatus
      ? window.TleSourceStatus.evaluate({ sources: resumeSources, tags: [] })
      : { count: 0, badge: 'missing', label: '無來源' };
    const explainBody = `<p style="margin:0 0 10px"><b>解析：</b>${esc(q.explanation || '本題尚無文字解析，請以上方導讀與來源連結為準。')}</p>${readingInPractice() ? '<div id="readingHost"></div>' : ''}`;
    const resumeIsLast = P.i + 1 >= P.ids.length;
    document.getElementById('reveal').innerHTML = `
      <div class="reveal">
        ${answerActionBar({ nextId: 'qNext', isLast: resumeIsLast, returnId: 'actionExit', noteHtml: esc('接續模式：先複習解析；要重新作答請離開後「重新開始」。') })}
        <div class="row spread">${banner}
          <span class="muted">官方給分：<b>${esc(answerLabel)}</b>${pick ? `｜上次選擇：${esc(pick)}` : ''}｜接續顯示解析，不會重複呼叫作答 API。</span></div>
        ${foldShell({ key: q.id + ':explain', label: '解析', bodyHtml: explainBody })}
        ${foldShell({ key: q.id + ':src', label: '來源', count: st.count, badgeHtml: sourceBadgeHtml(st), disabled: st.count === 0, bodyHtml: cites })}
        <div class="kp-chip-row">${mapBtn}</div>
        <div id="qInlineMapHost" class="inline-map-host"></div>
      </div>`;
    bindOfficialNext();
    bindPracticeActionExit('actionExit');
    bindFolds(document.getElementById('reveal'));
    hidePreAnswerSourceFold(q); // 接續流：同樣隱藏答前 :src-pre，避免與答後 :src 重複
    document.getElementById('qInlineMapBtn')?.addEventListener('click', () => toggleInlineMap(q));
    if (window.Teach) window.Teach.mount(q); // v1.9 考點速懂卡
    if (readingInPractice()) await renderReading(q); // AI 導讀第五層僅在設定開啟時於原刷題顯示
    await ensureEnrichMounted(q); // 工單1：接續流補掛 Enrich 進第三摺疊（變體題在函式內 return）
  }
  function mountResumeBanner() {
    const old = document.getElementById('resumeBanner'); if (old) old.remove();
    const snap = loadProgress();
    const setup = document.getElementById('practiceSetup');
    if (!snap || !setup) return;
    const subjectText = snap.subject ? subjName(snap.subject) : '全部科目';
    const info = `第 ${snap.i + 1} / ${snap.ids.length} 題（${fmtProgressTime(snap.startedAt)} 開始，${esc(subjectText)}／${esc(progressModeLabel(snap.mode, snap.source))}）`;
    const div = document.createElement('div');
    div.id = 'resumeBanner';
    div.className = 'card resume-banner';
    div.innerHTML = `<div class="resume-banner-row">
      <div class="resume-banner-text"><b>發現上次未完成的練習</b>
        <div class="muted" style="margin-top:4px">上次練到 ${info}。要繼續上次，還是重新開始？</div></div>
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <button class="btn btn-primary" id="rbResume">繼續上次</button>
        <button class="btn" id="rbRestart">重新開始</button>
        <button class="btn btn-ghost" id="rbDiscard">丟棄上次進度</button>
      </div></div>`;
    setup.parentNode.insertBefore(div, setup);
    document.getElementById('rbResume').onclick = () => {
      resumeFromSnapshot(snap);
      const b = document.getElementById('resumeBanner'); if (b) b.remove();
    };
    const discard = () => {
      clearProgress();
      // 同步清空記憶體 deck，避免切頁時 saveProgress 又把已丟棄的進度寫回 localStorage
      P.finished = true; P.ids = []; P.answeredQids = []; P.i = 0;
      const b = document.getElementById('resumeBanner'); if (b) b.remove(); T.toast('已清除上次練習進度');
    };
    document.getElementById('rbRestart').onclick = discard;
    document.getElementById('rbDiscard').onclick = discard;
  }
  async function resumeFromSnapshot(snap) {
    P.mode = snap.mode || 'all'; P.param = snap.param || ''; P.source = snap.source || 'official'; P.ratio = Number(snap.ratio) || 70;
    P.ids = Array.isArray(snap.ids) ? snap.ids.slice() : []; P.meta = snap.meta || {};
    P.i = Math.max(0, Math.min(Number.isInteger(snap.i) ? snap.i : 0, P.ids.length - 1));
    P.answeredQids = Array.isArray(snap.answeredQids) ? snap.answeredQids.slice() : [];
    P.startedAt = snap.startedAt || Date.now(); P.resumed = true; P.finished = false; P.note = '';
    P.enrichBox = null; P.enrichEl = null;
    const root = document.getElementById('practiceRoot');
    const banner = document.getElementById('practiceBanner');
    if (banner) banner.style.display = 'none';
    document.getElementById('practiceSetup').style.display = 'none';
    root.style.display = 'block';
    jumpPracticeTop();
    await renderQ({ resume: true });
    saveProgress();
  }
  async function submitAnswer(k, q, cause) {
    P.answered = true; window.KEY_ANSWER = false;
    const res = await T.api('POST', '/api/answer', { questionId: q.id, pick: k, cause });
    if (P.mode === 'queue' && P.param) {
      try { await T.api('POST', '/api/queue/done', { bucket: P.param, n: 1 }); } catch (e) { /* 完成數回報不阻斷作答體驗 */ }
    }
    if (!P.answeredQids.includes(q.id)) P.answeredQids.push(q.id);
    if (progressEligible()) saveLastView({ qid: q.id, pick: k, ok: !!res.ok, accepted: res.accepted_answers || acceptedKeys(q), source: 'official' });
    saveProgress();
    const acceptedShown = res.accepted_answers && res.accepted_answers.length ? res.accepted_answers : acceptedKeys(q);
    document.querySelectorAll('#optBox .option').forEach(b => {
      b.disabled = true;
      if (acceptedShown.includes(b.dataset.k)) b.classList.add('correct');
      else if (b.dataset.k === k && !res.ok) b.classList.add('wrong');
    });
    const answerLabel = res.rule_code === 'all_correct' ? '官方一律給分'
      : ((res.accepted_answers && res.accepted_answers.length ? res.accepted_answers.join(' 或 ') : (q.answer || '—')));
    const ruleHtml = res.rule_message ? `<div class="kp-card" style="margin:8px 0"><b>${esc(res.rule_message)}</b></div>` : '';
    const pendingHtml = (res.human_pending || q.human_pending || q.state === 'needs_human_review')
      ? '<div class="kp-card" style="border-left-color:var(--danger)"><b>待人工確認</b>：本題仍可練習，但不列入能力評分與模擬考計分；請至「來源稽核」查看清單。</div>' : '';
    const s = res.source || {};
    const srcLine = s.has_provenance
      ? `<span class="src-link">${s.year || '—'}年・${esc(subjName(s.subject)) || ''}・第${s.no || '—'}題
         ${s.pdf ? `｜來源：<a href="${esc(s.url || '#')}" target="_blank" rel="noopener">${esc(s.pdf)}${s.page ? ' 第' + s.page + '頁' : ''}</a>` : (s.url ? `｜<a href="${esc(s.url)}" target="_blank" rel="noopener">官方來源連結</a>` : '')}</span>`
      : `<span class="badge badge-danger">來源待補（此題不進模擬考配題）</span>`;
    const cites = (res.citations || []).length
      ? `<div class="kp-card"><b>依據（法條出處）</b><ul style="margin:6px 0;padding-left:18px">${res.citations.map(c => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(citeLabel(c))}</a></li>`).join('')}</ul></div>`
      : `<div class="muted" style="margin-top:8px">本題解析無引用法條。</div>`;
    const cardsHtml = (res.cards || []).map(c => {
      const typeLabel = ({ official: '官方', 'cross-checked': '交叉驗證', academic: '學術', media: '媒體', other: '其他' })[c.source_type] || (c.status || '來源');
      const refTime = c.retrieved_at || c.fetched_at;
      return `
      <div class="kp-card">
        <div class="row spread">
          <b>${esc(c.title || '知識卡')}</b>
          <span class="chip ${c.status === 'official' ? 'ok' : ''}">${esc(typeLabel)}</span>
        </div>
        <div class="muted">${esc(c.body || '')}</div>
        ${c.quote ? `<div class="enrich-quote" style="font-size:12.5px;color:#5a6b80;background:#f4f7fb;border-left:3px solid #b9cbe2;border-radius:0 8px 8px 0;padding:7px 10px;margin:8px 0;line-height:1.6">原文摘錄：${esc(c.quote)}</div>` : ''}
        <div class="muted" style="margin-top:6px;line-height:1.8">
          <div>發布機關：${esc(c.publisher || c.source_name || '未標示')}</div>
          <div>來源：${c.source_url ? `<a href="${esc(c.source_url)}" target="_blank" rel="noopener">開啟官方原文 ↗</a>` : '無 source_url，不顯示採納按鈕'}</div>
          ${c.article ? `<div>條號：${esc(c.article)}</div>` : ''}
          ${c.version_note ? `<div>版本／條號：${esc(c.version_note)}</div>` : ''}
          ${c.effective_date ? `<div>生效日：${esc(c.effective_date)}</div>` : ''}
          <div>取回時間：${esc(refTime || '—')}（距今 ${c.age_days ?? '—'} 天）</div>
          ${c.verified_by || c.verified_at ? `<div>驗證紀錄：${esc(c.verified_by || '')}${c.verified_at ? '（' + esc(c.verified_at) + '）' : ''}</div>` : ''}
          ${c.stale ? '<span class="badge badge-danger">需複查（超過90天；只標記不刪卡）</span>' : ''}
          ${c.subject === 'law' ? ' <button class="btn btn-ghost btn-sm" data-recheck-card="' + c.id + '">重新查核</button>' : ''}
        </div>
      </div>`;
    }).join('');
    const kpHtml = (res.kps || []).map(k => `<button class="chip" data-goto="kps">${esc(k.title)}</button>`).join(' ');
    // F1 追加規格：答後常駐＝答對/答錯狀態、官方給分與你的答案、SRS、錯因分類、上下題；
    // 「查看解析」收原文解析＋五層 AI 導讀；「查看來源（n）」收官方來源與法條引用；兩鈕獨立。
    const srcSources = [s].concat((res.citations || []).filter(c => c && c.url).map(c => ({ url: c.url })));
    const st = window.TleSourceStatus ? window.TleSourceStatus.evaluate({ sources: srcSources, tags: [] }) : { count: 0, badge: 'missing', label: '無來源' };
    const explainBody = `<p style="margin:0 0 10px"><b>解析：</b>${esc(res.explanation)}</p>${readingInPractice() ? '<div id="readingHost"></div>' : ''}`;
    // 無外部來源時保留既有紅色警示常駐；有來源時才把 srcLine 收進摺疊 body
    const sourceFoldBody = st.count === 0 ? cites : `<div style="margin-bottom:8px">${srcLine}</div>${cites}`;
    const sourceWarnVisible = st.count === 0 ? `<div style="margin:8px 0">${srcLine}</div>` : '';
    const officialIsLast = P.i + 1 >= P.ids.length;
    document.getElementById('reveal').innerHTML = `
      <div class="reveal">
        ${answerActionBar({ nextId: 'qNext', isLast: officialIsLast, returnId: 'actionExit' })}
        <div class="row spread"><b style="color:${res.ok ? 'var(--ok)' : 'var(--danger)'}">${res.ok ? '答對了 ✓' : '答錯 ✕'}</b>
          <span class="muted answer-meta">正確答案 <b>${esc(answerLabel)}</b>　你選 ${k}　${res.next_due ? `下次複習 ${esc(res.next_due)}` : '已熟練，不再排入複習'}</span></div>
        ${ruleHtml}
        ${pendingHtml}
        ${foldShell({ key: q.id + ':explain', label: '解析', bodyHtml: explainBody })}
        ${sourceWarnVisible}
        ${foldShell({ key: q.id + ':src', label: '來源', count: st.count, badgeHtml: sourceBadgeHtml(st), disabled: st.count === 0, bodyHtml: sourceFoldBody })}
        <div class="kp-chip-row">${kpHtml}${(res.kps || []).length ? '<button class="btn btn-ghost btn-sm" id="qInlineMapBtn" data-inline-map>看導圖</button>' : ''}</div>
        <div id="qInlineMapHost" class="inline-map-host"></div>
        ${cardsHtml}
        ${!res.ok ? optionalCausePanelHtml() : ''}
      </div>`;
    bindOfficialNext();
    bindPracticeActionExit('actionExit');
    bindFolds(document.getElementById('reveal'));
    hidePreAnswerSourceFold(q); // 答後隱藏 :src-pre，只留 reveal 內一顆 :src 摺疊
    document.getElementById('qInlineMapBtn')?.addEventListener('click', () => toggleInlineMap(q));
    document.querySelectorAll('[data-cause-optional]').forEach(b => b.onclick = () => supplementCause(b.dataset.causeOptional, q, b));
    const causeSkip = document.getElementById('causeSkip');
    if (causeSkip) causeSkip.onclick = () => skipCause();
    if (window.Teach) window.Teach.mount(q); // v1.9 考點速懂卡（唯讀教學層）
    if (readingInPractice()) renderReading(q); // 工單3：預設 all_practice，原刷題即渲染五層導讀；reading_only 時僅導讀版顯示
    document.querySelectorAll('[data-recheck-card]').forEach(b => b.onclick = recheckCard);
  }
  async function recheckCard(e) {
    const cardId = e.currentTarget.dataset.recheckCard;
    try {
      const r = await T.api('GET', '/api/enrich/check-validity');
      const c = (r.cards || []).find(x => x.id === cardId);
      if (!c) { T.toast('此卡非 official／cross-checked，不列入線上複查（pending/rejected 不排程）。'); return; }
      T.toast(c.needs_recheck ? `需複查：${c.note}` : `複查完成：${c.note}`, c.needs_recheck ? 'err' : 'ok');
    } catch (err) {
      T.toast('補強模組未安裝或離線，無法線上重新查核；卡片保留不刪。', 'err');
    }
  }

  reg('practice', '刷題', '✏️', async function (view, param) {
    view.innerHTML = `
      <div class="card" id="practiceSetup">
        <div class="section-title">選擇題庫條件</div>
        <div class="row">
          <select id="psSource" class="input" style="max-width:230px" aria-label="練習題來源">
            <option value="official">只練真題</option>
            <option value="variant" ${T.state.settings.allow_variants === true ? '' : 'disabled'}>只練 AI 變體</option>
            <option value="mixed" ${T.state.settings.allow_variants === true ? '' : 'disabled'}>混合：真題＋變體</option>
          </select>
          <select id="psRatio" class="input" style="max-width:230px" hidden>
            <option value="70">真題 70% / 變體 30%</option>
            <option value="50">真題 50% / 變體 50%</option>
            <option value="80">真題 80% / 變體 20%</option>
          </select>
          <select id="psSubject" class="input" style="max-width:220px">
            <option value="">全部科目</option>
            ${subjList().map(([k, v]) => `<option value="${k}">${esc(v.name)}</option>`).join('')}
          </select>
          <select id="psMode" class="input" style="max-width:210px">
            <option value="all">全部真題</option>
            <option value="review">今日待複習（SRS）</option>
            <option value="mistakes">錯題本</option>
          </select>
          <button class="btn btn-primary" id="psStart">開始作答</button>
        </div>
        <div class="row" style="margin-top:10px;font-size:13.5px;align-items:center">
          <label class="row" style="gap:6px"><input type="checkbox" id="psInter" ${T.state.settings.allow_interleave !== false ? 'checked' : ''}>交錯混排</label>
          <label class="row" style="gap:6px"><input type="checkbox" id="psVariants" ${T.state.settings.allow_variants === true ? 'checked' : ''}>允許 AI 變體進入一般混合練習</label>
        </div>
        <div class="row" style="margin-top:10px;font-size:13.5px;align-items:center;gap:10px">
          <label class="row" style="gap:8px"><b>導讀顯示位置：</b>
            <select id="psReading" class="input" style="max-width:320px" aria-label="導讀顯示位置">
              <option value="reading_only" ${T.state.settings.reading_placement === 'reading_only' ? 'selected' : ''}>僅導讀版（原刷題只顯示原文解析）</option>
              <option value="all_practice" ${(T.state.settings.reading_placement ?? 'all_practice') === 'all_practice' ? 'selected' : ''}>全部刷題都顯示導讀（預設）</option>
            </select>
          </label>
        </div>
        <div class="muted" style="margin-top:6px">交錯混排可跨知識點出題；AI 變體只影響一般混合練習的候選題，正式模擬考維持分科真題配卷規則，變體題仍獨立統計。</div>
        <div class="muted" style="margin-top:10px">真題作答會顯示正解、解析、法條依據與來源；AI 變體題只列入變體獨立正確率，不計入真題題數、真題正確率、能力分數與模擬考。</div>
        <div id="psMixPreview" class="muted" style="margin-top:8px"></div>
      </div>
      <div id="practiceBanner" class="practice-banner" style="display:none"></div>
      <div id="practiceRoot" style="display:none"></div>`;
    function syncPracticeSource() {
      const sourceSelect = document.getElementById('psSource');
      if (T.state.settings.allow_variants !== true && ['variant', 'mixed'].includes(sourceSelect.value)) sourceSelect.value = 'official';
      const source = sourceSelect.value;
      const mixed = source === 'mixed';
      document.getElementById('psRatio').hidden = !mixed;
      document.getElementById('psMode').disabled = source !== 'official';
      document.getElementById('psSubject').disabled = source !== 'official';
      if (source !== 'official') {
        document.getElementById('psMode').value = 'all';
      }
      updateMixPreview();
    }
    async function updateMixPreview() {
      const source = document.getElementById('psSource').value;
      const box = document.getElementById('psMixPreview');
      if (!box) return;
      if (source !== 'mixed') { box.innerHTML = ''; return; }
      const ratio = Number(document.getElementById('psRatio').value || 70);
      box.textContent = '正在估算本次混合實際題量…';
      try {
        const [off, vart] = await Promise.all([
          T.api('GET', '/api/questions'),
          T.api('GET', '/api/variant/questions')
        ]);
        const plan = planMixedDeck(off.questions || [], vart.questions || [], ratio);
        const shortfall = plan.variantShortfall > 0
          ? `；變體池不足 ${plan.variantShortfall} 題，已由真題補足`
          : '；各科變體足額';
        box.innerHTML = `本次實際預估：真題 <b>${plan.officialCount}</b> 題＋變體 <b>${plan.variantCount}</b> 題（變體 <b>${plan.variantRatio.toFixed(1)}%</b>、真題 <b>${plan.officialRatioActual.toFixed(1)}%</b>）${shortfall}。`;
      } catch (err) {
        box.textContent = '尚無法即時估算混合比例，開始作答時仍會顯示實際組成。';
      }
    }
    syncPracticeSource();
    document.getElementById('psSource').onchange = syncPracticeSource;
    document.getElementById('psRatio').onchange = updateMixPreview;
    document.getElementById('psStart').onclick = () => {
      const source = document.getElementById('psSource').value;
      const ratio = Number(document.getElementById('psRatio').value || 70);
      startPractice(document.getElementById('psMode').value, document.getElementById('psSubject').value || undefined, source, ratio);
    };
    document.getElementById('psInter').onchange = async e => {
      await T.api('POST', '/api/settings', { allow_interleave: e.target.checked });
      T.state.settings.allow_interleave = e.target.checked;
      T.toast(e.target.checked ? '已開啟交錯混排' : '已關閉交錯混排（改為原序）');
    };
    document.getElementById('psVariants').onchange = async e => {
      await T.api('POST', '/api/settings', { allow_variants: e.target.checked });
      T.state.settings.allow_variants = e.target.checked;
      document.getElementById('psSource').querySelector('option[value="variant"]').disabled = !e.target.checked;
      document.getElementById('psSource').querySelector('option[value="mixed"]').disabled = !e.target.checked;
      if (!e.target.checked && ['variant', 'mixed'].includes(document.getElementById('psSource').value)) document.getElementById('psSource').value = 'official';
      syncPracticeSource();
      T.toast(e.target.checked ? '已啟用 AI 變體混合練習（正式模擬考不變）' : '已停用 AI 變體混合練習（正式模擬考不變）');
    };
    const psReading = document.getElementById('psReading');
    if (psReading) psReading.onchange = async e => {
      await T.api('POST', '/api/settings', { reading_placement: e.target.value });
      T.state.settings.reading_placement = e.target.value;
      T.toast(e.target.value === 'all_practice' ? '已改為全部刷題顯示導讀（預設模式）' : '已改回僅導讀版顯示導讀；原刷題只顯示原文解析');
    };
    if (param) {
      const parts = String(param).split(':');
      const mode = parts[0], arg = parts[1];
      if (mode === 'queue') startPractice('queue', arg, 'official');
      else if (mode === 'single') startPractice('single', arg, 'official');
      else if (mode === 'list') startPractice('list', arg, 'official'); // v1.9 衝刺
      else if (mode === 'kp') startPractice('kp', arg, 'official');
      else if (mode === 'go') startPractice('all', arg || '', 'official'); // 新 IA：主刷題＝priority 答對墊底
      else if (mode === 'review') startPractice('review', '', 'official'); // 新 IA：SRS 今日複習獨立入口
      else if (mode === 'reviewcap') startPractice('reviewcap', arg || '20', 'official'); // v1.9.2：一輪最多 N 題的複習，避免一次面對全部積壓
      else if (mode === 'source') startPractice('all', undefined, arg || 'variant', Number(parts[2] || 70));
    } else {
      // 無深層參數（由導覽列或點「刷題」進入）才顯示接續提示條；單題／知識點單題走 param，不介入
      mountResumeBanner();
    }
  });

  // 切換到其他視圖（或從單題等深層連結離開本輪）前存一次；beforeunload 再保險寫入；作答寫入仍只走 API
  T.onBeforeGoto(() => saveProgress());
  window.addEventListener('beforeunload', () => saveProgress());

  /* ================= 2b. AI 變體題庫：獨立統計，不併入真題 ================= */
  reg('variants', 'AI 變體題庫', '🧪', async function (view) {
    const st = await T.api('GET', '/api/variant/status');
    const acc = st.accuracy || {};
    if (!st.available) {
      view.innerHTML = emptyState('尚未載入變體題庫', `目前沒有可用的 AI 變體題。真題刷題、錯題複習、模擬考與能力報告均可正常使用；變體資料檔就緒後，此頁會顯示題數、獨立正確率與混合練習入口。`);
      return;
    }
    const subjectRows = Object.entries(st.by_subject || {}).map(([sid, n]) => `<tr><td>${esc(subjName(sid))}</td><td>${n}</td></tr>`).join('');
    view.innerHTML = `
      <div class="grid">
        ${statBox('官方真題', st.official_count || 0, '與變體分開統計')}
        ${statBox('AI 變體題', st.variant_count || 0, '非官方試題')}
        ${statBox('變體作答數', acc.attempts || 0, '不寫入真題紀錄')}
        ${statBox('變體正確率', acc.accuracy === null || acc.accuracy === undefined ? '—' : acc.accuracy + '%', `答對 ${acc.correct || 0} 題次`)}
        ${statBox('平均難度', acc.avg_difficulty ?? '—', '難度 1 ～ 5')}
      </div>
      <div class="card" style="margin-top:14px">
        <div class="section-title">變體練習來源選擇</div>
        <p class="muted">變體題答案只會更新這一頁的獨立正確率；不會改變真題題數、真題正確率、能力分、錯題本與模擬考配卷。</p>
        <div class="row" style="margin-top:10px">
          <button class="btn btn-primary" data-goto="practice" data-param="source:variant">只練變體題</button>
          <button class="btn" data-goto="practice" data-param="source:mixed:70">混合 70% 真題 / 30% 變體</button>
          <button class="btn" data-goto="practice" data-param="source:mixed:50">混合 50% 真題 / 50% 變體</button>
          <button class="btn" data-goto="practice" data-param="source:mixed:80">混合 80% 真題 / 20% 變體</button>
        </div>
      </div>
      <div class="card" style="margin-top:14px">
        <div class="section-title">分科變體題數</div>
        <table class="table">
          <thead><tr><th>科目</th><th>題數</th></tr></thead>
          <tbody>${subjectRows || '<tr><td colspan="2">尚無分科統計。</td></tr>'}</tbody>
        </table>
      </div>`;
  });

  /* ================= 3. 錯題本 ================= */
  /* ================= 4. 模擬考 + 答題卡 ================= */
  const M = { items: [], answers: {}, flags: {}, i: 0, timer: null, endsAt: 0 };
  function teardownMock() { clearInterval(M.timer); M.timer = null; }
  // v1.9.3 模考接續：只存本機 UI 狀態（題目清單、已選答案、標記、剩餘時間），成績仍只在交卷時由 /api/mock/submit 計算
  const MOCK_KEY = 'tle_mock_progress_v1';
  function saveMock() { try { if (M.sessionId && M.items.length) localStorage.setItem(MOCK_KEY, JSON.stringify({ sessionId: M.sessionId, items: M.items, answers: M.answers, flags: M.flags, i: M.i, endsAt: M.endsAt })); } catch (e) {} }
  function loadMock() { try { const s = JSON.parse(localStorage.getItem(MOCK_KEY) || 'null'); return s && s.sessionId && Array.isArray(s.items) && s.items.length ? s : null; } catch (e) { return null; } }
  function clearMock() { try { localStorage.removeItem(MOCK_KEY); } catch (e) {} }
  async function resumeMock(s) {
    try { await T.api('POST', '/api/mock/restore', { sessionId: s.sessionId, items: s.items.map(it => ({ id: it.id, subject: it.subject })) }); }
    catch (e) { T.toast('這場模考無法接續，已清除：' + e.message, 'err'); clearMock(); T.goto('mock'); return; }
    M.sessionId = s.sessionId; M.items = s.items; M.answers = s.answers || {}; M.flags = s.flags || {}; M.i = Math.min(s.i || 0, s.items.length - 1); M.endsAt = s.endsAt;
    document.getElementById('mockSetup').style.display = 'none';
    document.getElementById('mockReport').style.display = 'none';
    document.getElementById('mockExam').style.display = 'grid';
    clearInterval(M.timer); M.timer = setInterval(tick, 1000);
    drawMockQ(); tick();
  }
  window.__tleMockTeardown = teardownMock;
  reg('mock', '模擬考', '📝', async function (view) {
    let mockCfg = null;
    try { mockCfg = await T.api('GET', '/api/mock/config'); } catch (e) { mockCfg = null; }
    const cfg = (mockCfg && mockCfg.subjects) ? mockCfg.subjects : T.state.scoring.subjects;
    const opRule = T.state.scoring?.official_pass || null;
    const customGates = T.state.scoring?.ability?.gates || {};
    const customThresholdRows = [
      ['近 2 次模擬平均', customGates.mock_avg_last2_min],
      ['英語模擬成績', customGates.english_mock_min],
      ['任一科模擬成績', customGates.any_subject_mock_min]
    ].map(([label, value]) => `<tr><td>${esc(label)}</td><td>${Number.isFinite(Number(value)) ? '≥' + value : '設定不足'}</td></tr>`).join('');
    const hist = await T.api('GET', '/api/mock/history');
    const configRows = Object.entries(cfg).map(([k, v]) => `<tr><td>${esc(v.name)}</td><td>${v.mock_count ?? '—'} 題</td><td>${v.minutes ?? '—'} 分鐘</td></tr>`).join('');
    view.innerHTML = `
      <div id="mockSetup">
        <div class="warning-banner" role="alert">作答會自動保存，中途離開可以回來接續；但計時不會暫停，建議一次做完。</div>
        <div class="card" style="margin-top:12px"><div class="section-title">開始一場模擬考</div>
          <div class="row">
            <select id="mkSubject" class="input" style="max-width:220px" aria-label="選擇模擬考科目">
              <option value="">四科全考</option>
              ${subjList().map(([k, v]) => `<option value="${k}">只考${esc(v.name)}（${cfg[k]?.mock_count ?? v.mock_count}題/${cfg[k]?.minutes ?? v.minutes}分鐘）</option>`).join('')}
            </select>
            <span class="muted" style="font-size:13.5px">只出歷屆真題，依正式考試的題數與時間。</span>
            <button class="btn btn-primary" id="mkStart">開始模擬考</button>
            <button class="btn btn-ghost" id="mkSheet">列印空白答題卡</button>
          </div>
          <details class="dev-only" style="margin-top:12px"><summary>目前配卷資訊（來自既有設定）</summary>
            <table class="tbl" style="margin-top:8px"><thead><tr><th>科目</th><th>題數</th><th>時間</th></tr></thead><tbody>${configRows}</tbody></table>
          </details>
          <details class="dev-only" style="margin-top:12px"><summary>OMR 光學閱卷方案（v0.2 規劃，本版不做）</summary>
            <table class="tbl"><thead><tr><th>方案</th><th>體積／成本</th><th>離線</th></tr></thead><tbody>
              ${(T.state.scoring.omr_future?.options || []).map(o => `<tr><td>${esc(o.name)}</td><td>${esc(o.cost)}</td><td>${o.offline ? '是' : '否'}</td></tr>`).join('')}
            </tbody></table></details>
        </div>
        ${opRule ? `<div class="card" style="margin-top:14px"><div class="section-title">及格標準</div>
          <p>${esc(opRule.rule_text || '四科簡單平均 ≥60 且英語 ≥50；任一科 0 分或缺考，不予及格。')}</p>
          
        </div>` : ''}
        <div class="card dev-only" style="margin-top:14px"><div class="section-title">自訂建議上場門檻（讀自既有評分設定；不同於官方及格線）</div>
          <table class="tbl"><thead><tr><th>指標名稱</th><th>顯示門檻</th></tr></thead><tbody>${customThresholdRows}</tbody></table>
        </div>
        <div class="card" style="margin-top:14px"><div class="section-title">最近成績</div>
          ${hist.history.length ? `<table class="tbl"><thead><tr><th>時間</th><th>加權總分</th><th>官方判定</th>${Object.keys(cfg).map(k => `<th>${esc(cfg[k].name)}</th>`).join('')}</tr></thead>
            <tbody>${hist.history.map(h => `<tr><td>${esc(h.at.slice(0, 16).replace('T', ' '))}</td><td><b>${h.total}</b></td><td>${officialShort(h.official_pass)}</td>${Object.keys(cfg).map(k => `<td>${h.by_subject?.[k] ?? '—'}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="muted">尚無模擬考紀錄。</p>'}
        </div>
      </div>
      <div id="mockExam" style="display:none"></div>
      <div id="mockReport" style="display:none"></div>`;
    // 從今日路徑「每週模擬考（分四天考）」進來：先選好今天那一科
    try { const pre = sessionStorage.getItem('tle_mock_pre'); if (pre !== null) { sessionStorage.removeItem('tle_mock_pre'); const sel = document.getElementById('mkSubject'); if (sel && Array.from(sel.options).some(o => o.value === pre)) sel.value = pre; } } catch (e) { /* 略過 */ }
    document.getElementById('mkStart').onclick = () => { if (loadMock() && !confirm('有一場還沒交卷的模擬考，開始新的一場會放棄它。確定嗎？')) return; clearMock(); startMock(document.getElementById('mkSubject').value || null); };
    const saved = loadMock();
    if (saved) {
      const left = Math.floor((saved.endsAt - Date.now()) / 1000), answered = Object.keys(saved.answers || {}).length;
      const bn = document.createElement('div'); bn.className = 'card mock-resume';
      bn.innerHTML = `<div><b>有一場還沒交卷的模擬考</b><div class="muted">已作答 ${answered} / ${saved.items.length} 題　${left > 0 ? `剩餘 ${Math.ceil(left / 60)} 分鐘（計時沒有暫停）` : '作答時間已到'}</div></div>
        <div class="row"><button class="btn btn-primary" id="mkResume">${left > 0 ? '繼續作答' : '交卷看成績'}</button><button class="btn btn-ghost" id="mkDiscard">放棄這場</button></div>`;
      document.getElementById('mockSetup').prepend(bn);
      bn.querySelector('#mkResume').onclick = () => resumeMock(saved);
      bn.querySelector('#mkDiscard').onclick = () => { if (confirm('放棄後這場的作答不會計分，確定嗎？')) { clearMock(); bn.remove(); } };
    }
    document.getElementById('mkSheet').onclick = printBlankSheet;
  });
  async function startMock(subject) {
    const r = await T.api('POST', '/api/mock/start', { subject: subject || undefined });
    M.sessionId = r.sessionId;
    M.items = r.items; M.answers = {}; M.flags = {}; M.i = 0; M.endsAt = Date.now() + r.totalSeconds * 1000;
    (r.warnings || []).forEach(w => T.toast(w, 'err'));
    document.getElementById('mockSetup').style.display = 'none';
    document.getElementById('mockReport').style.display = 'none';
    const box = document.getElementById('mockExam'); box.style.display = 'grid';
    clearInterval(M.timer);
    M.timer = setInterval(tick, 1000);
    drawMockQ();
    tick();
    saveMock();
  }
  function tick() {
    const left = Math.max(0, Math.floor((M.endsAt - Date.now()) / 1000));
    const el = document.getElementById('mkTimer'); if (el) el.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    if (left === 0) submitMock(true);
  }
  function drawMockQ() {
    const box = document.getElementById('mockExam');
    const it = M.items[M.i];
    const q = window.__mq && window.__mq[it.id];
    box.className = 'mock-wrap';
    box.innerHTML = `
      <div class="warning-banner" role="alert">作答會自動保存，中途關閉程式也能回來接續；計時不會暫停。</div>
      <div style="margin-top:12px">
        <div class="card row spread"><span class="muted">${M.i + 1} / ${M.items.length}</span><span class="timer" id="mkTimer">--:--</span></div>
        <div class="card" style="margin-top:12px">
          ${psgBlock(it.passage, true)}
          <p class="mock-stem">${esc(it.stem)}</p>
          ${['A', 'B', 'C', 'D'].map(k => `<label class="option" data-k="${k}"><span class="key">${k}</span><span>${esc(it.options?.[k] || '')}</span></label>`).join('')}
          <div class="row" style="margin-top:10px">
            <button class="btn btn-ghost btn-sm" id="mkFlag">${M.flags[it.id] ? '取消標記' : '標記待回顧'}</button>
            <button class="btn btn-ghost btn-sm" id="mkPrev">上一題</button>
            <button class="btn btn-primary btn-sm" id="mkNext">下一題</button>
            <button class="btn btn-accent" id="mkSubmit">交卷</button>
          </div>
        </div>
      </div>
      <div class="card answer-sheet">
        <b>答題卡</b>
        <div class="muted">實心＝已答　琥珀＝標記　空心＝未答　鍵盤：1–4 或 A–D 作答，← → 換題</div>
        <div class="sheet-grid" id="sheetGrid" style="margin-top:10px"></div>
      </div>`;
    box.querySelectorAll('.option').forEach(b => b.onclick = () => { M.answers[it.id] = b.dataset.k; b.parentElement.querySelectorAll('.option').forEach(x => x.classList.remove('selected')); b.classList.add('selected'); drawSheet(); saveMock(); });
    document.getElementById('mkFlag').onclick = () => { M.flags[it.id] = !M.flags[it.id]; drawMockQ(); saveMock(); };
    document.getElementById('mkPrev').onclick = () => { if (M.i > 0) { M.i--; drawMockQ(); saveMock(); } };
    document.getElementById('mkNext').onclick = () => { if (M.i < M.items.length - 1) { M.i++; drawMockQ(); saveMock(); } };
    document.getElementById('mkSubmit').onclick = () => submitMock(false);
    if (M.answers[it.id]) box.querySelector(`.option[data-k="${M.answers[it.id]}"]`)?.classList.add('selected');
    drawSheet();
    window.__mq = window.__mq || {}; window.__mq[it.id] = it;
  }
  function drawSheet() {
    const g = document.getElementById('sheetGrid');
    if (!g) return;
    g.innerHTML = M.items.map((it, idx) => {
      let cls = 'cell';
      if (M.answers[it.id]) cls += ' answered';
      if (M.flags[it.id]) cls += ' flagged';
      if (idx === M.i) cls += ' current';
      return `<div class="${cls}" data-idx="${idx}">${idx + 1}</div>`;
    }).join('');
    g.querySelectorAll('.cell').forEach(c => c.onclick = () => { M.i = Number(c.dataset.idx); drawMockQ(); });
  }
  async function submitMock(auto) {
    if (!auto && Object.keys(M.answers).length < M.items.length && !confirm(`尚有 ${M.items.length - Object.keys(M.answers).length} 題未答，確定交卷？`)) return;
    clearInterval(M.timer);
    const r = await T.api('POST', '/api/mock/submit', { sessionId: M.sessionId, answers: M.answers });
    clearMock(); M.sessionId = null;
    reportMock(r);
  }
  function reportMock(r) {
    document.getElementById('mockExam').style.display = 'none';
    const box = document.getElementById('mockReport'); box.style.display = 'block';
    const customSubjectMin = T.state.scoring?.ability?.gates?.any_subject_mock_min;
    const rows = Object.entries(r.by_subject).map(([k, v]) => {
      const reached = Number.isFinite(customSubjectMin) && v >= customSubjectMin;
      return `<tr><td>${esc(subjName(k))}</td><td><b>${v}</b></td><td>${reached ? `達自訂參考≥${customSubjectMin}` : `未達自訂參考<${customSubjectMin ?? 'MISSING'}`}</td></tr>`;
    }).join('');
    const op = r.official_pass || { status: 'insufficient_data', passed: false, reasons: ['尚未回傳官方規則結果。'], formula: '', rule: {}, inputs: {}, metrics: {} };
    const opBadge = op.status === 'pass'
      ? '<span class="verdict PASS">依官方規則：及格</span>'
      : op.status === 'fail'
        ? '<span class="verdict NOT">依官方規則：不及格</span>'
        : op.status === 'missing_rule'
          ? '<span class="verdict NOT">官方規則設定缺鍵（MISSING）</span>'
          : '<span class="verdict NOT">依官方規則：尚不足資料判定</span>';
    const opInputRows = Object.entries(op.inputs || {}).map(([k, v]) =>
      `<tr><td>${esc(subjName(k))}</td><td>${v === null ? '缺成績' : esc(String(v))}</td></tr>`).join('');
    const opReasons = (op.reasons || []).map(x => `<li>${esc(x)}</li>`).join('');
    const simpleRows = Object.entries(r.by_subject).map(([k, v]) => `<div class="v19-stat${v < 60 ? ' warn' : ''}"><div class="k">${esc(subjName(k))}</div><div class="v">${v}<small>分</small></div><div class="bar ${v < 60 ? 'accent' : ''}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div></div>`).join('');
    box.innerHTML = `<div class="card mock-result"><div class="row spread"><div class="section-title" style="margin:0">這場的成績</div>${opBadge}</div>
      <div class="v19-grid-4" style="margin-top:14px">${simpleRows}</div>
      <div class="muted" style="margin-top:10px">${esc(op.rule?.rule_text || '')}</div></div>
      <div class="card dev-only" style="margin-top:14px"><div class="section-title">加權總分 ${r.total}（自訂參考）</div>
      <table class="tbl"><thead><tr><th>科目</th><th>分數</th><th>自訂參考</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="card dev-only" style="margin-top:14px">
        <div class="section-title">官方及格規則（獨立計算，不覆蓋上方自訂建議）</div>
        <div class="row" style="margin:8px 0">${opBadge}<span class="muted">${esc(op.rule?.rule_text || '')}</span></div>
        <div class="formula">${esc(op.formula || '')}</div>
        <table class="tbl" style="margin-top:10px"><thead><tr><th>輸入科目</th><th>分數</th></tr></thead><tbody>${opInputRows}</tbody></table>
        <div style="margin-top:10px"><b>判定原因：</b>
          ${opReasons ? `<ul style="margin:6px 0 0 18px">${opReasons}</ul>` : '<span class="muted">各項條件均達到。</span>'}
        </div>
      </div>
      <div class="card" style="margin-top:14px"><div class="section-title">這場最弱的考點</div>
      ${r.weak_top5.length ? r.weak_top5.map(w => `<span class="chip amber" data-goto="weakplan">${esc(w.title)}（錯${w.wrong_times}次）</span>`).join(' ') : '<span class="muted">無錯題</span>'}
      <div class="row spread" style="margin-top:18px"><h4 style="margin:0">錯題檢討（${r.wrong.length} 題）</h4>
        <div class="row">${r.wrong.length ? `<button class="btn btn-primary btn-sm" data-goto="practice" data-param="list:${esc(r.wrong.slice(0, 80).map(w => w.questionId).join(','))}">把錯題重做一遍</button>` : ''}<button class="btn btn-ghost btn-sm" data-goto="mock">再考一場</button></div></div>
      ${r.wrong.map(w => `<details class="mock-wrong" data-qid="${esc(w.questionId)}" data-your="${esc(w.your || '')}" data-acc="${esc((w.accepted_answers || []).join(''))}"><summary><span>${esc(subjName(w.subject))}</span>${esc(w.stem)}<em>你選 ${esc(w.your || '未答')}　正確 ${esc(w.correct)}</em></summary><div class="mock-wrong-body"><div class="muted">載入中…</div></div></details>`).join('') || '<p class="muted">全對！</p>'}</div>`;
    box.querySelectorAll('details.mock-wrong').forEach(d => d.addEventListener('toggle', async () => {
      if (!d.open || d.dataset.loaded) return; d.dataset.loaded = '1';
      const body = d.querySelector('.mock-wrong-body');
      try {
        const q = await T.api('GET', '/api/questions/' + encodeURIComponent(d.dataset.qid));
        let teachHtml = '';
        try { const t = await T.api('GET', '/api/teaching/' + encodeURIComponent(d.dataset.qid)); if (t && t.found && window.Teach) teachHtml = window.Teach.html(t.item, q); } catch (e) {}
        body.innerHTML = ['A', 'B', 'C', 'D'].map(k => `<div class="option ${d.dataset.acc.includes(k) ? 'correct' : (d.dataset.your === k ? 'wrong' : '')}" style="cursor:default"><span class="key">${k}</span><span>${esc(q.options?.[k] || '')}</span></div>`).join('') + teachHtml;
      } catch (e) { body.innerHTML = '<div class="muted">這題的內容載入失敗。</div>'; }
    }));
  }
  function printBlankSheet() {
    const cfg = T.state.scoring.subjects;
    const html = `<h2>考必過 · 空白答題卡（列印用 A4）</h2>` +
      Object.entries(cfg).map(([k, v]) => `<h3>${esc(v.name)}（${v.mock_count} 題，${v.minutes} 分鐘）</h3>
      <table class="sheet-print" style="width:100%;border-collapse:collapse">${Array.from({ length: Math.ceil(v.mock_count / 10) }, (_, ri) => `<tr>${Array.from({ length: 10 }, (_, ci) => { const n = ri * 10 + ci + 1; return n <= v.mock_count ? `<td style="height:34px">${n}</td>` : '<td></td>'; }).join('')}</tr>`).join('')}</table>`).join('');
    T.setPrintArea(html);
    T.toast('空白答題卡內容已產生；可使用瀏覽器列印預覽查看。', 'ok');
  }

  /* ================= 6. 學習計畫 ================= */
  /* ================= 7. 知識點庫 + SVG 導圖 ================= */
  // 自製輕量 SVG 樹狀導圖（無 markmap 外部相依；取捨見 README）
  function svgMap(kp, sentences, qs) {
    const nodes = [{ depth: 0, label: kp.title, kind: 'root' }];
    sentences.forEach(s => nodes.push({ depth: 1, label: s, kind: 'txt' }));
    qs.slice(0, 8).forEach(q => nodes.push({ depth: 2, label: (q.stem || '').slice(0, 26), kind: 'q', qid: q.id }));
    const colX = [20, 230, 470];
    const rowH = 34;
    nodes.forEach((n, i) => { n.y = 40 + i * rowH; n.x = colX[n.depth]; });
    const h = 60 + nodes.length * rowH;
    let lines = '', elems = '';
    nodes.forEach((n, i) => {
      if (n.depth > 0) { const p = nodes[i - 1]; lines += `<path class="map-line" d="M${p.x + 120},${p.y} C${p.x + 170},${p.y} ${n.x - 60},${n.y} ${n.x},${n.y}"/>`; }
      const w = n.depth === 0 ? 180 : n.depth === 1 ? 210 : 250;
      elems += `<g class="map-node ${n.kind === 'q' ? 'q' : ''}" ${n.qid ? `data-mapq="${n.qid}"` : ''}>
        <rect x="${n.x}" y="${n.y - 14}" width="${w}" height="26" rx="10"></rect>
        <text x="${n.x + 10}" y="${n.y + 4}">${esc(n.label)}</text></g>`;
    });
    return `<svg width="760" height="${h}" viewBox="0 0 760 ${h}">${lines}${elems}</svg>`;
  }

  /* ================= 8. 虛擬題庫 ================= */
  reg('bank', '虛擬題庫', '🧩', async function (view) {
    const r = await T.api('GET', '/api/bank');
    view.innerHTML = `
      <div class="card"><div class="section-title">新增題目（AI 生成預設進待審，人工通過才入練習池）</div>
        <div class="grid grid-2">
          <div class="field" style="grid-column:1/-1"><label>題幹</label><textarea class="input" id="bqStem"></textarea></div>
          ${['A', 'B', 'C', 'D'].map(k => `<div class="field"><label>選項 ${k}</label><input class="input" id="bq${k}"></div>`).join('')}
          <div class="field"><label>正解</label><select class="input" id="bqAns">${['A', 'B', 'C', 'D'].map(k => `<option>${k}</option>`).join('')}</select></div>
          <div class="field"><label>來源</label><select class="input" id="bqSrc"><option value="manual">人工自建</option><option value="ai_generated">AI 生成（需審核）</option></select></div>
          <div class="field" style="grid-column:1/-1"><label>解析（可選）</label><textarea class="input" id="bqExp"></textarea></div>
        </div>
        <button class="btn btn-primary" id="bqSave">新增（待審）</button>
      </div>
      <div id="bqList" style="margin-top:14px"></div>`;
    function draw() {
      const groups = { pending_review: '待審核', approved: '已通過', rejected: '已駁回' };
      document.getElementById('bqList').innerHTML = Object.entries(groups).map(([st, label]) => {
        const items = r.items.filter(x => x.state === st);
        return `<div class="card" style="margin-top:12px"><div class="section-title">${label}（${items.length}）</div>
          ${items.map(x => `<div class="kp-card">${x.source === 'ai_generated' ? '<span class="chip amber">AI 變體題</span>' : ''}
            ${esc(x.stem)}
            <div class="row" style="margin-top:6px">
            ${st === 'pending_review' ? `<button class="btn btn-primary btn-sm" data-app="${x.id}">審核通過</button><button class="btn btn-danger btn-sm" data-rej="${x.id}">駁回</button>` : ''}
            <span class="muted">正解 ${x.answer}</span></div></div>`).join('') || '<p class="muted">無</p>'}`;
      }).join('');
      document.querySelectorAll('[data-app]').forEach(b => b.onclick = async () => { await T.api('POST', `/api/bank/${b.dataset.app}/approve`); T.toast('已通過，進入練習池'); refresh(); });
      document.querySelectorAll('[data-rej]').forEach(b => b.onclick = async () => { await T.api('POST', `/api/bank/${b.dataset.rej}/reject`); T.toast('已駁回'); refresh(); });
    }
    async function refresh() { Object.assign(r, await T.api('GET', '/api/bank')); draw(); }
    document.getElementById('bqSave').onclick = async () => {
      const body = { stem: bqStem.value, options: { A: bqA.value, B: bqB.value, C: bqC.value, D: bqD.value }, answer: bqAns.value, explanation: bqExp.value, source: bqSrc.value };
      if (!body.stem || !body.options.A) return T.toast('題幹與至少一個選項必填', 'err');
      await T.api('POST', '/api/bank', body); T.toast('已存入待審'); refresh();
    };
    draw();
  });

  /* ================= 10. 打包與更新 ================= */
  reg('package', '打包更新', '📦', async function (view) {
    const st = await T.api('GET', '/api/settings');
    view.innerHTML = `
      <div class="card"><div class="section-title">一鍵打包離線版</div>
        <label class="row" style="margin-bottom:10px"><input type="checkbox" id="pgProg"> 附帶我的進度（檔名標 personal；預設不帶個人紀錄）</label>
        <div class="row"><button class="btn btn-primary" id="pgBuild">產生離線包 ZIP</button>
        <button class="btn btn-ghost" id="pgUpd">產生更新包（僅內容包）</button></div>
        <div id="pgResult" class="muted" style="margin-top:10px"></div>
        <div class="muted" style="margin-top:10px">打包自動排除 _dev 目錄（含簽章私鑰）；預設不帶 紀錄\\records.json 與 license.json。</div>
      </div>
      <div class="muted" style="margin-top:10px">模擬考政策：僅使用真題；待人工確認題不計分，且不以 AI 變體題補題。</div>`;
    document.getElementById('pgBuild').onclick = async () => {
      const box = document.getElementById('pgResult'); box.textContent = '打包中（含 node.exe，約需數十秒）…';
      try {
        const r = await T.api('POST', '/api/package', { includeProgress: document.getElementById('pgProg').checked });
        box.innerHTML = `✅ 完成：<br>檔案：${esc(r.zipPath)}<br>大小：${(r.sizeBytes / 1024 / 1024).toFixed(1)} MB　檔案數：${r.fileCount}<br>內容包版本：${esc(r.content_version)}${r.leak_dev ? '<br><span style="color:var(--danger)">警告：偵測到 _dev 外洩！</span>' : ''}`;
      } catch (e) { box.textContent = '失敗：' + e.message; }
    };
    document.getElementById('pgUpd').onclick = async () => {
      const box = document.getElementById('pgResult');
      try { const r = await T.api('POST', '/api/package/update'); box.innerHTML = `✅ 更新包：${esc(r.zipPath)}（${(r.sizeBytes / 1024).toFixed(0)} KB，${r.fileCount} 檔）`; }
      catch (e) { box.textContent = '失敗：' + e.message; }
    };
  });

  /* ================= 11. 驗證模式頁 ================= */
  reg('verify', '驗證紀錄', '✅', async function (view) {
    const r = await T.api('GET', '/api/verifications');
    view.innerHTML = `
      <div class="card"><div class="section-title">新增驗證紀錄</div>
        <div class="row"><label>版本號 <input class="input" id="vfVer" style="width:160px" value="${T.state.meta?.content_version || '0.1.0'}"></label>
        <label>日期 <input class="input" id="vfDate" type="date" value="${T.todayISO()}"></label></div>
        <div id="vfRows" style="margin-top:10px"></div>
        <div class="row" style="margin-top:10px"><button class="btn btn-ghost btn-sm" id="vfAdd">＋新增勾選項</button>
        <button class="btn btn-primary" id="vfSave">儲存驗證紀錄</button></div>
      </div>
      <div class="card" style="margin-top:14px"><div class="section-title">問題清單（所有未通過項目自動彙整，可標記已修）</div><div id="vfIssues"></div></div>
      <div id="vfList" style="margin-top:14px"></div>`;
    let rows = [{ name: '啟動與瀏覽器開啟', passed: true, note: '' }];
    function drawRows() {
      document.getElementById('vfRows').innerHTML = rows.map((r, i) => `<div class="row" style="margin:6px 0">
        <input class="input" style="flex:2" value="${esc(r.name)}" oninput="window._vfRows[${i}].name=this.value">
        <select class="input" style="width:130px" onchange="window._vfRows[${i}].passed=this.value==='1'">
          <option value="1" ${r.passed ? 'selected' : ''}>通過</option><option value="0" ${!r.passed ? 'selected' : ''}>未通過</option></select>
        <input class="input" style="flex:1" placeholder="備註" value="${esc(r.note)}" oninput="window._vfRows[${i}].note=this.value">
        <button class="btn btn-danger btn-sm" onclick="window._vfRows.splice(${i},1);document.dispatchEvent(new Event('vfredraw'))">刪</button>
      </div>`).join('');
      window._vfRows = rows;
    }
    document.addEventListener('vfredraw', drawRows); drawRows();
    document.getElementById('vfAdd').onclick = () => { rows.push({ name: '', passed: true, note: '' }); drawRows(); };
    document.getElementById('vfSave').onclick = async () => {
      await T.api('POST', '/api/verifications', { version: vfVer.value, date: vfDate.value, items: rows.map(r => ({ name: r.name, passed: r.passed, note: r.note, fixed: false })) });
      T.toast('已儲存'); refresh();
    };
    async function refresh() {
      const data = await T.api('GET', '/api/verifications');
      let issues = [];
      data.items.forEach((v, vi) => v.items.forEach((it, ii) => { if (!it.passed) issues.push({ v, vi, it, ii }); }));
      document.getElementById('vfIssues').innerHTML = issues.length ? issues.map(x => `<div class="kp-card">❌ ${esc(x.it.name)}（${esc(x.v.version)}）
        <button class="btn btn-sm" data-fix="${x.vi}:${x.ii}">標記已修</button></div>`).join('') : '<p class="muted">無未通過項目。</p>';
      document.querySelectorAll('[data-fix]').forEach(b => b.onclick = async () => { const [vi, ii] = b.dataset.fix.split(':'); await T.api('POST', `/api/verifications/${data.items[vi].id}/fix`, { itemIndex: Number(ii) }); T.toast('已標記'); refresh(); });
      document.getElementById('vfList').innerHTML = data.items.map(v => `
        <div class="card" style="margin-top:12px"><div class="row spread"><b>${esc(v.version)} · ${esc(v.date)}</b>
          <span class="row"><button class="btn btn-ghost btn-sm" data-vjson="${v.id}">匯出 JSON</button>
          <button class="btn btn-ghost btn-sm" data-vprint="${v.id}">列印／存 PDF</button></span></div>
          <table class="tbl" style="margin-top:8px"><thead><tr><th>項目</th><th>結果</th><th>備註</th></tr></thead><tbody>
          ${v.items.map(it => `<tr><td>${esc(it.name)}${it.fixed ? '（已修）' : ''}</td><td>${it.passed ? '✅' : '❌'}</td><td>${esc(it.note || '')}</td></tr>`).join('')}</tbody></table>
        </div>`).join('');
      document.querySelectorAll('[data-vjson]').forEach(b => b.onclick = () => { const v = data.items.find(x => x.id === b.dataset.vjson); T.downloadJSON('驗證報告-' + v.version + '.json', v); });
      document.querySelectorAll('[data-vprint]').forEach(b => b.onclick = () => {
        const v = data.items.find(x => x.id === b.dataset.vprint);
        T.setPrintArea(`<h2>驗證報告 ${esc(v.version)}　${esc(v.date)}</h2>
          <table class="sheet-print" style="width:100%;border-collapse:collapse"><thead><tr><th>項目</th><th>結果</th><th>備註</th></tr></thead>
          <tbody>${v.items.map(it => `<tr><td>${esc(it.name)}${it.fixed ? '（已修）' : ''}</td><td>${it.passed ? '通過' : '未通過'}</td><td>${esc(it.note || '')}</td></tr>`).join('')}</tbody></table>`);
        T.toast('驗證報告內容已產生，可使用瀏覽器列印預覽。', 'ok');
      });
    }
    refresh();
  });

  /* ================= 12. 來源稽核（第10節 B；題庫來源 vs 知識卡來源） ================= */
  reg('audit', '來源稽核', '🔎', async function (view) {
    const [a, e] = await Promise.all([
      T.api('GET', '/api/audit'),
      T.api('GET', '/api/enrich/audit').catch(() => null)
    ]);
    const shareBar = (label, n, total) => `<div class="subj-row"><span class="name">${label}</span>${bar(n / Math.max(1, total))}<span class="val">${n}</span></div>`;
    const rawEStatus = e ? Object.entries(e.by_status || {}) : [];
    const eStatus = rawEStatus.filter(([, n]) => n > 0);
    const eType = e ? Object.entries(e.by_source_type || {}).filter(([, n]) => n > 0) : [];
    const eMissing = (e && e.missing_fields) || [];
    const eUnreach = (e && e.unreachable_sources) || [];
    view.innerHTML = `
      <div class="card hero"><div><div class="muted">來源稽核總覽（題庫即時計算；知識卡合併 enrich 模組）</div>
        <div class="countdown-num">${a.totals.official_total}<span style="font-size:14px;color:var(--muted)"> 道真題</span>　${a.totals.variant_total}<span style="font-size:14px;color:var(--muted)"> 道 AI 變體（獨立統計）</span>　${e ? e.totals.cards : a.totals.card_total}<span style="font-size:14px;color:var(--muted)"> 張卡</span></div></div>
        <span class="row"><button class="btn btn-ghost" data-audjson>匯出稽核 JSON</button><button class="btn btn-primary" data-audprint>列印／存 PDF</button></span></div>
      <div class="section-title" style="margin-top:18px">一、題庫來源（questions）</div>
      <div class="grid grid-3">
        <div class="card"><b>各科真題數</b>${Object.entries(a.official_by_subject).map(([k, v]) => shareBar(subjName(k), v, a.totals.official_total)).join('')}</div>
        <div class="card"><b>真題來源類型佔比</b>${shareBar('official 官方', a.share.official, a.totals.official_total)}${shareBar('academic 學術', a.share.academic, a.totals.official_total)}${shareBar('media 媒體', a.share.media, a.totals.official_total)}${shareBar('other 其他', a.share.other, a.totals.official_total)}</div>
        <div class="card"><b>題目狀態分流</b>
          <p>真題 ${a.totals.official_total}；AI／自建變體 ${a.totals.variant_total}；待審核 ${(a.status_counts?.pending_review || 0)}；待人工確認 ${(a.status_counts?.needs_human_review || 0)}；已拒絕 ${(a.status_counts?.rejected || 0)}</p>
          <p class="muted">變體題預設不進模擬考；待人工確認題可練習，但不進能力評分與模擬考計分。</p></div>
      </div>
      <div class="grid grid-2" style="margin-top:14px">
        <div class="card"><div class="section-title">題目缺欄位清單（容錯計入缺口）</div>
          ${a.missing_fields.length ? `<table class="tbl"><thead><tr><th>題號</th><th>缺口</th></tr></thead><tbody>${a.missing_fields.map(m => `<tr><td>${esc(m.id)}</td><td>${m.reasons.join('、')}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">無缺欄位。</p>'}</div>
        <div class="card"><div class="section-title">尚未取得一級來源的題目</div>
          ${a.no_primary_source.length ? `<table class="tbl"><thead><tr><th>題號</th><th>年份</th><th>題幹摘要</th></tr></thead><tbody>${a.no_primary_source.map(q => `<tr><td>${esc(q.id)}</td><td>${q.year}</td><td>${esc(q.stem)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">皆已具備一級來源。</p>'}</div>
      </div>
      <div class="section-title" style="margin-top:18px">待人工確認題（可練習；不計能力分、不計模擬考分）</div>
      <div class="card">
        <div class="row spread">
          <b>共 ${a.needs_human_review?.length || 0} 題</b>
          <a class="btn btn-ghost btn-sm" href="/api/audit/needs-human/export" download>匯出待確認 CSV</a>
        </div>
        ${a.needs_human_review?.length ? `<table class="tbl" style="margin-top:10px"><thead><tr><th>題號</th><th>科目</th><th>原因</th><th>PDF頁</th><th>來源連結</th><th>題幹摘要</th></tr></thead><tbody>${a.needs_human_review.map(q => `<tr><td>${esc(q.id)}</td><td>${esc(q.subject_name || q.subject)}</td><td>${esc(q.reason)}</td><td>${esc(q.pdf_page || '—')}</td><td>${q.source_url ? `<a href="${esc(q.source_url)}" target="_blank" rel="noopener">開啟來源</a>` : '—'}</td><td>${esc(q.stem)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">目前無待人工確認題。</p>'}
      </div>
      <div class="section-title" style="margin-top:18px">二、知識卡來源（cards / enrich）</div>
      ${e ? `<div class="grid grid-3">
        <div class="card"><b>卡片狀態</b>${eStatus.map(([k,v]) => shareBar(k, v, e.totals.cards)).join('')}<p class="muted">official／cross-checked／相容舊 accepted 進排程與計分；pending／rejected 不進。</p></div>
        <div class="card"><b>卡片來源類型</b>${eType.length ? eType.map(([k,v]) => shareBar(k, v, e.totals.cards)).join('') : '<p class="muted">已標註狀態，尚未填寫來源類型的候選卡不顯示於此。</p>'}</div>
        <div class="card"><b>不可達／待查來源</b>${eUnreach.length ? eUnreach.map(s => `<div class="muted">· ${esc(s.domain || s.id || '來源')}：${esc(s.status)}（${esc(s.reason || '')}）</div>`).join('') : '<p class="muted">目前無不可達來源。</p>'}</div>
      </div>
      <div class="grid grid-2" style="margin-top:14px">
        <div class="card"><div class="section-title">知識卡可補強來源註記（不影響正式出題）</div>${eMissing.length ? `<p class="muted">共 ${eMissing.length} 張既有知識卡尚未填寫 enrich 線索欄位；題目層級來源檢查以上方題庫清單為準，以下僅顯示前 20 筆供後續補強。</p><table class="tbl" style="margin-top:8px"><thead><tr><th>卡 ID</th><th>待補欄位</th></tr></thead><tbody>${eMissing.slice(0, 20).map(m => `<tr><td>${esc(m.cardId)}</td><td>${m.missing.join('、')}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">沒有待補來源註記卡片。</p>'}</div>
        <div class="card"><div class="section-title">未採納／被忽略卡片</div>${(a.pending_rejected || []).length ? `<table class="tbl"><thead><tr><th>卡</th><th>狀態</th><th>說明</th></tr></thead><tbody>${a.pending_rejected.map(c => `<tr><td>${esc(c.title)}</td><td>${c.status}</td><td>${esc(c.reason || '')}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">無 pending／rejected 卡片。</p>'}</div>
      </div>` : `<div class="card"><b>知識卡補強模組未載入</b><p class="muted">基本題庫稽核仍可使用；official／cross-checked 卡片狀態與不可達來源清單待模組安裝後顯示。</p></div>`}
      <div class="card" style="margin-top:14px"><div class="section-title">排程引擎與開源授權清單（合規自證，全部本機 vendor）</div>
        <div class="row" style="margin-bottom:10px">
          <span class="chip ${a.scheduler?.engine === 'fsrs' ? 'amber' : ''}">排程：${esc(a.scheduler?.engine || '—')}</span>
          <span class="muted">${esc(a.scheduler?.graduated_rule || '')}</span>
        </div>
        ${a.scheduler?.note ? `<p class="badge badge-danger">${esc(a.scheduler.note)}</p>` : '<p class="muted">ts-fsrs 已載入；外層畢業規則：連對 3 次且 lapses ≤ 1。</p>'}
        <table class="tbl"><thead><tr><th>元件</th><th>版本</th><th>授權</th><th>用途</th><th>位置</th></tr></thead>
        <tbody>${(a.licenses || []).map(l => `<tr><td>${esc(l.name)}</td><td>${esc(l.version)}</td><td>${esc(l.license)}</td><td>${esc(l.purpose)}</td><td class="muted">${esc(l.location)}</td></tr>`).join('')}</tbody></table>
      </div>
      <div class="card" style="margin-top:14px"><div class="section-title">與 data/audit.json 對照</div>
        ${a.audit_compare.present ? (a.audit_compare.differences.length ? a.audit_compare.differences.map(d => `<div class="kp-card">${d.field}：audit.json=${d.audit_json}，即時=${d.live}</div>`).join('') : '<p class="muted">與 audit.json 一致。</p>') : `<p class="muted">${esc(a.audit_compare.note)}</p>`}</div>`;
    const combined = { generated_at: new Date().toISOString(), question_audit: a, card_audit: e };
    view.querySelector('[data-audjson]').onclick = () => T.downloadJSON('來源稽核報告.json', combined);
    view.querySelector('[data-audprint]').onclick = () => {
      T.setPrintArea(`<h2>來源稽核報告 ${esc(a.content_version)}</h2>
      <p>題庫：真題 ${a.totals.official_total}／AI 變體 ${a.totals.variant_total}；題目缺欄位 ${a.missing_fields.length}；缺一級來源 ${a.no_primary_source.length}；待人工確認 ${a.totals.needs_human_review}。</p>
      <p>知識卡：${e ? `狀態 ${Object.entries(e.by_status||{}).map(([k,v])=>k+':'+v).join('、')}` : '補強模組未載入'}。</p>`);
      T.toast('稽核報告內容已產生，可使用瀏覽器列印預覽。', 'ok');
    };
  });

  /* ================= 12c. 考試技巧回測（容錯吃 tips_backtest.json；缺檔顯示空狀態） ================= */
  reg('tips', '考試技巧', '💡', async function (view) {
    const r = await T.api('GET', '/api/tips');
    if (!r.available) {
      view.innerHTML = emptyState('尚未載入考試技巧回測資料', '目前沒有歷屆命中率與無效技巧對照；基本刷題、真題解析與模擬考功能不受影響。資料檔就緒後，本頁會顯示每項技巧的適用情境與實測案例。');
      return;
    }
    const d = r.data || {};
    const tips = Array.isArray(d.tips) ? d.tips : [];
    const rejected = Array.isArray(d.rejected) ? d.rejected : [];
    const reverse = Array.isArray(d.reverse) ? d.reverse : [];
    const policy = d.special_question_policy || null;
    function stepsText(x) {
      if (Array.isArray(x.steps)) return `<ol>${x.steps.map(s => `<li>${esc(typeof s === 'string' ? s : (s.step || s.text || JSON.stringify(s)))}</li>`).join('')}</ol>`;
      return `<div class="muted">${esc(x.steps || x.instructions || '尚無步驟說明；本項主要作為回測記錄。')}</div>`;
    }
    function optionText(c) {
      const opts = c.options_snapshot || c.options || {};
      return c.answer ? (opts[c.answer] || c.option_text || '') : (c.option_text || c.option || c.text || '');
    }
    function casesHtml(x, limit = 3) {
      const cases = (x.cases || []).slice(0, limit);
      if (!cases.length) return '<p class="muted">尚無歷屆案例。</p>';
      return `<table class="tbl"><thead><tr><th>年度</th><th>科目</th><th>題號</th><th>對應選項原文</th><th>實際答案</th><th>技巧預測</th></tr></thead>
        <tbody>${cases.map(c => `<tr>
          <td>${esc(c.year || '—')}</td><td>${esc(c.subject_name || subjName(c.subject) || '—')}</td>
          <td>${esc(c.no || '—')}</td><td>${esc(optionText(c))}</td>
          <td>${esc(c.answer || '—')}</td><td>${esc((c.rule_prediction || []).join('/') || '—')}</td></tr>`).join('')}</tbody></table>`;
    }
    function hitText(x) {
      const h = x.backtest || x.hit || {};
      const baseline = Number(h.baseline ?? 0.25);
      const numericRate = Number(h.rate ?? h.hit_rate);
      const formattedRate = Number.isFinite(numericRate)
        ? (numericRate <= 1 ? (numericRate * 100).toFixed(1) + '%' : numericRate + '%')
        : '—';
      const baselinePct = baseline <= 1 ? (baseline * 100).toFixed(1) + '%' : baseline + '%';
      const reverseFlag = !!x.warning || h.tail === 'lower' || (Number.isFinite(numericRate) && numericRate < baseline);
      return { applied: h.applied ?? '—', correct: h.correct ?? '—', rate: formattedRate, baseline: baselinePct, reverse: reverseFlag, note: h.note || x.reason || '' };
    }
    function rejectedCard(x) {
      const h = hitText(x);
      return `<div class="card tip-card reverse-card">
        <div class="row spread"><b>${esc(x.name || '無效技巧')}</b><span class="badge badge-danger">本項經回測無效</span></div>
        <div class="muted" style="margin-top:8px">${esc(x.reason || h.note || '歷屆回測未顯示足夠優勢，不建議作為主要答題策略。')}</div>
        <div class="muted" style="margin-top:8px">套用 ${h.applied} 題｜答對 ${h.correct} 題｜命中率 ${h.rate}｜隨機基準 ${h.baseline}</div>
        ${casesHtml(x, 1)}
      </div>`;
    }
    function reverseCard(x) {
      const h = hitText(x);
      const evidence = x.evidence_example;
      return `<div class="card tip-card reverse-card">
        <div class="row spread"><b>${esc(x.name || '反向技巧')}</b><span class="badge badge-danger">用了反而更差</span></div>
        <div class="muted" style="margin-top:8px">${esc(x.warning || h.note || '回測顯示低於隨機基準，應避免主動使用。')}</div>
        <div class="muted" style="margin-top:8px">套用 ${h.applied} 題｜答對 ${h.correct} 題｜命中率 ${h.rate}｜隨機基準 ${h.baseline}</div>
        ${evidence ? `<table class="tbl" style="margin-top:8px"><tbody><tr><th>年度</th><td>${esc(evidence.year || '—')}</td><th>科目</th><td>${esc(evidence.subject_name || subjName(evidence.subject) || '—')}</td><th>題號</th><td>${esc(evidence.no || '—')}</td></tr></tbody></table>` : ''}
      </div>`;
    }
    view.innerHTML = `
      <div class="warning-banner">⚠ 技巧只用於不會的題提高猜對率，不能取代知識；官方真題仍應優先讀懂題幹與法條依據。</div>
      <div class="card" style="margin-top:14px"><div class="section-title">資料版本與母體</div>
        <div class="muted">${esc(d.meta?.generated_at || '尚未標示日期')}｜母題 ${d.meta?.question_count ?? '—'}｜可用猜題母體 ${d.meta?.pool_after_exclusion ?? '—'}｜隨機基準 25%</div>
        <div class="muted">${esc(d.meta?.method || '')}</div>
      </div>
      <div class="grid" style="margin-top:14px">
        ${tips.map((x, i) => {
          const h = hitText(x);
          return `<div class="card tip-card">
            <div class="row spread"><b>${esc(x.name || `技巧 ${i + 1}`)}</b>
              <span class="chip">命中率 ${h.rate}｜vs 隨機 ${h.baseline}</span></div>
            <div class="muted" style="margin-top:6px">適用題型：${esc(x.applies_to || x.applicable_type || '未標示')}</div>
            <div style="margin-top:8px">${stepsText(x)}</div>
            <div class="muted" style="margin-top:8px">回測：套用 ${h.applied} 題｜答對 ${h.correct} 題｜命中率 ${h.rate}｜隨機基準 ${h.baseline}</div>
            <div class="muted" style="margin-top:8px">${esc(x.verdict || x.note || h.note || '')}</div>
            <div style="margin-top:10px">${casesHtml(x, 3)}</div>
          </div>`;
        }).join('') || '<p class="muted">尚無有效技巧卡。</p>'}
      </div>
      ${policy ? `<div class="card" style="margin-top:14px"><div class="section-title">特殊題型處理規則（不計入猜題命中率）</div>
        <p>${esc(policy.name || '')}</p>
        <div class="muted">排除 ${policy.excluded_from_hit_pool?.total_excluded ?? '—'} 題（一律給分 ${policy.excluded_from_hit_pool?.all_correct ?? '—'}、可接受答案 ${policy.excluded_from_hit_pool?.answer_accept ?? '—'}）；可用猜題母體 ${policy.excluded_from_hit_pool?.pool_used ?? '—'} 題。</div>
        <div class="muted" style="margin-top:6px"><b>官方一律給分：</b>${esc(policy.all_correct_rule?.strategy || '不適用長度／位置猜題規則。')}</div>
        <div class="muted" style="margin-top:6px"><b>官方可接受答案：</b>${esc(policy.answer_accept_rule?.strategy || '可在官方可接受選項間選擇。')}</div>
        <div class="muted" style="margin-top:6px"><b>組合題：</b>${esc(policy.combo_rule?.strategy || '先逐項判斷述項真假，不使用單選題位置技巧。')}</div></div>` : ''}
      <div class="section-title" style="margin-top:22px">本項經回測無效（${rejected.length}）</div>
      <div class="grid">${rejected.map(rejectedCard).join('') || '<p class="muted">目前沒有被回測排除的技巧。</p>'}</div>
      <div class="section-title" style="margin-top:22px">反向提示：用了反而更差（${reverse.length}）</div>
      <div class="grid">${reverse.map(reverseCard).join('') || '<p class="muted">目前沒有低於隨機基準的反向技巧。</p>'}</div>`;
  });

  /* ================= 13. 關於 ================= */
  reg('about', '關於', 'ℹ️', async function (view) {
    const lic = await T.api('GET', '/api/license');
    const es = await T.api('GET', '/api/enrich/status');
    const sch = await T.api('GET', '/api/scheduler/status').catch(() => T.state.scheduler || {});
    const engineLabel = sch.engine === 'fsrs'
      ? 'ts-fsrs 6.0.0（MIT，本機 vendor）＋外層畢業規則'
      : '簡化排程（FSRS 載入失敗，非靜默降級；詳見來源稽核頁）';
    view.innerHTML = `
      <div class="card"><div class="section-title">版本與機器</div>
        <table class="tbl"><tbody>
          <tr><td>程式版本</td><td>v1.9.0</td></tr>
          <tr><td>內容包版本</td><td>${esc(T.state.meta?.content_version || '—')}（${T.state.meta?.is_sample ? '示範題庫' : '正式內容包'}）</td></tr>
          <tr><td>機器碼</td><td><code>${esc(lic.machineId)}</code> <button class="btn btn-ghost btn-sm" data-copy="${esc(lic.machineId)}">複製</button></td></tr>
          <tr><td>授權狀態</td><td>${esc(lic.label)}</td></tr>
          <tr class="dev-only"><td>補強模組</td><td>${es.available ? '已載入' : esc(es.message)}</td></tr>
          <tr class="dev-only"><td>排程引擎</td><td>${esc(engineLabel)}${sch.note ? `<br><span class="badge badge-danger">${esc(sch.note)}</span>` : ''}</td></tr>
          <tr class="dev-only"><td>一般練習出題</td><td>${T.state.settings.allow_interleave !== false ? '交錯混排（跨知識點）' : '原序排列'}</td></tr>
        </tbody></table></div>
      <div class="card" style="margin-top:14px"><div class="section-title">啟用授權碼</div>
        <div class="muted" style="margin-bottom:8px">授權碼綁定這台電腦。請把上方的機器碼提供給販售者，收到授權碼後整段貼在下面。</div>
        <textarea class="input" id="lcKey" placeholder="TLE1.xxx.xxx" style="min-height:80px"></textarea>
        <div class="row" style="margin-top:8px"><button class="btn btn-primary" id="lcAct">驗證並啟用</button>
        <button class="btn btn-ghost" id="lcOff">解除啟用</button></div>
        <div id="lcMsg" class="muted" style="margin-top:8px"></div>
        <div class="muted" style="margin-top:8px">授權碼驗證未通過、已過期或與這台電腦不符時，會進入唯讀模式（可看題、不儲存進度）。${lic.days_left != null ? `目前授權剩餘 ${lic.days_left} 天。` : ''}</div></div>
      <div class="grid grid-2 dev-only" style="margin-top:14px">
        <div class="card"><b>自用版 vs 商用版</b>
          <table class="tbl"><thead><tr><th>項目</th><th>自用 personal</th><th>商用 commercial</th></tr></thead><tbody>
          <tr><td>練習／SRS／模擬考</td><td>✅</td><td>✅</td></tr>
          <tr><td>離線打包</td><td>✅</td><td>✅</td></tr>
          <tr><td>授權綁機</td><td>否（預設全功能）</td><td>是，核發商用授權碼</td></tr>
          <tr><td>重散佈／販售</td><td>禁止</td><td>依授權書範圍</td></tr></tbody></table></div>
        <div class="card"><b>著作權紅線</b>
          <ul><li>著作權法第 9 條第 1 項第 5 款：依法令舉行之考試試題不得為著作權標的，官方題可自由使用但須標註年度出處。</li>
          <li>詳解、知識卡為自行撰寫，不得抄錄補習班／出版社教材。</li>
          <li>AI 變體題須人工審核；無來源 URL 之卡片一律不採納。</li></ul></div>
      </div>
      <div class="card" style="margin-top:14px"><div class="section-title">免責聲明</div><p class="muted">${esc(T.state.brand?.disclaimer || '')}</p></div>`;
    document.getElementById('lcAct').onclick = async () => {
      const msg = document.getElementById('lcMsg');
      try {
        const r = await T.api('POST', '/api/license/activate', { key: lcKey.value });
        msg.textContent = '啟用成功：' + (r.status?.label || '已啟用');
        msg.style.color = 'var(--ok)';
        T.toast('授權有效，已啟用'); T.refreshLicenseBadge();
      } catch (e) {
        msg.textContent = '啟用失敗：' + (e.data?.reason || e.message);
        msg.style.color = 'var(--danger)';
        T.toast('啟用失敗：' + (e.data?.reason || e.message), 'err');
      }
    };
    document.getElementById('lcOff').onclick = async () => {
      const r = await T.api('POST', '/api/license/deactivate');
      const msg = document.getElementById('lcMsg');
      msg.textContent = '已解除啟用：' + ((r.status && r.status.label) || '');
      msg.style.color = 'var(--muted)';
      T.toast('已解除啟用'); T.refreshLicenseBadge();
    };
  });

  /* ================= F2. 英語單詞本（僅英語科；清單／翻面單字卡／挖空四選一） ================= */
  // 導覽列建立
  window.buildNav = function () {
    const nav = document.getElementById('nav');
    const primaryIds = ['dashboard', 'healthcheck', 'retention', 'roadmap', 'practice', 'autopilot', 'mistakes', 'mock', 'pacing', 'weakplan', 'wordbook', 'more'];
    const primary = primaryIds.map(id => window.VIEWS?.[id]).filter(Boolean);
    nav.innerHTML = primary.map(v => `<button class="nav-btn" data-view="${v.id}" aria-label="${esc(v.label)}">${v.icon} ${v.label}</button>`).join('');
    nav.querySelectorAll('.nav-btn').forEach(b => b.onclick = () => T.goto(b.dataset.view));
  };

  /* ===== v0.8 加法式公開 hook：僅供 app/autopilot.js 重用現有刷題能力 =====
     不新增寫入端點、不新增 records 欄位、不碰 localStorage 資料結構；下列方法要麼唯讀、
     要麼直接轉呼叫既有函式，既有函式內部邏輯一律未改。自動推進計時器留在 autopilot.js 記憶體。 */
  window.TLEPractice = {
    // 啟動與 practice 預設完全相同的「全部真題＋priority=1」排序（官方順序，禁止自製排序）
    startOfficialDeck: function () { return startPractice('all', '', 'official', 70); },
    // 唯讀快照：驅動 sticky 進度條；陣列僅給長度，不洩漏可變內部物件本體
    getState: function () {
      return {
        i: P.i, total: P.ids.length, currentId: P.ids[P.i] || null,
        answered: !!P.answered, answeredCount: Array.isArray(P.answeredQids) ? P.answeredQids.length : 0,
        mode: P.mode, source: P.source, finished: !!P.finished
      };
    },
    // 程式化下一題：等同點擊現有 #qNext，完全重用答後推進邏輯
    next: function () { const b = document.getElementById('qNext'); if (b) b.click(); },
    // 接續相關：讀取現有 localStorage 進度（沿用同一 PROGRESS_KEY，不新增資料欄位）
    peekSaved: function () {
      const s = loadProgress();
      if (!s) return null;
      return { i: s.i, total: s.ids.length, mode: s.mode, source: s.source, subject: s.subject || null, startedAt: s.startedAt || null };
    },
    resumeSaved: function () { const s = loadProgress(); return s ? resumeFromSnapshot(s) : null; },
    discardSaved: function () { clearProgress(); }
  };
})();
