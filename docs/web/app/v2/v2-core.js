/*
 * v2-core.js — 領隊考試通 v2 介面：共用：圖示、API 包裝、AI 狀態、英文點字與單詞本、側邊圖示列、換頁轉場、小工具
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const T = V2.T;
  const api = (...a) => V2.api(...a);
  const applyPrefs = (...a) => V2.applyPrefs(...a);
  const esc = V2.esc;
  const prefs = V2.prefs;
  const savePrefs = (...a) => V2.savePrefs(...a);

  /* ---------- 圖示 ---------- */
  const P = 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const I = {
    path: `<svg viewBox="0 0 24 24" ${P}><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" ${P}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>`,
    word: `<svg viewBox="0 0 24 24" ${P}><path d="M4 19 9 5l5 14M5.8 14h6.4"/><path d="M15 12h5M17.5 9.5v5"/></svg>`,
    book: `<svg viewBox="0 0 24 24" ${P}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>`,
    search: `<svg viewBox="0 0 24 24" ${P}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>`,
    arrow: `<svg viewBox="0 0 24 24" ${P}><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
    x: `<svg viewBox="0 0 24 24" ${P}><path d="M6 6l12 12M18 6 6 18"/></svg>`,
    check: `<svg viewBox="0 0 24 24" ${P}><path d="m5 12 5 5 9-10"/></svg>`,
    flame: `<svg viewBox="0 0 24 24" ${P}><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-6 6-6 10-1-1-2-2-2-4-1 2-1 3-1 6 0 4 3 7 7 7z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    target: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>`,
    globe: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`,
    pen: `<svg viewBox="0 0 24 24" ${P}><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>`,
    cards: `<svg viewBox="0 0 24 24" ${P}><rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" ${P}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>`,
    // 12-10 手機版底部列：一看就懂的圖示（今天＝家、講義＝打開的書、題庫＝清單打勾、我的＝人）
    home: `<svg viewBox="0 0 24 24" ${P}><path d="M3.5 10.5 12 3.8l8.5 6.7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/></svg>`,
    open: `<svg viewBox="0 0 24 24" ${P}><path d="M12 6.5C10.3 5 7.8 4.3 3.5 4.5v14c4.3-.2 6.8.5 8.5 2 1.7-1.5 4.2-2.2 8.5-2v-14c-4.3-.2-6.8.5-8.5 2z"/><path d="M12 6.5v14"/></svg>`,
    quiz: `<svg viewBox="0 0 24 24" ${P}><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="m8 9 1.6 1.6L12.5 7.7M8 15.5l1.6 1.6 2.9-2.9M14.5 9.5h2M14.5 16h2"/></svg>`,
    user: `<svg viewBox="0 0 24 24" ${P}><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.2 4-6.5 8-6.5s7.2 2.3 8 6.5"/></svg>`,
    chev: `<svg viewBox="0 0 24 24" ${P}><path d="m9 5 7 7-7 7"/></svg>`,
    // 12-10 講義口播：耳機、播放、暫停、倒退／快轉 15 秒
    phones: `<svg viewBox="0 0 24 24" ${P}><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.4-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>`,
    back15: `<svg viewBox="0 0 24 24" ${P}><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.5v3.7h3.7"/><text x="12" y="15.2" text-anchor="middle" font-size="7.2" font-weight="700" fill="currentColor" stroke="none" font-family="-apple-system,system-ui,sans-serif">15</text></svg>`,
    fwd15: `<svg viewBox="0 0 24 24" ${P}><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 3.5v3.7h-3.7"/><text x="12" y="15.2" text-anchor="middle" font-size="7.2" font-weight="700" fill="currentColor" stroke="none" font-family="-apple-system,system-ui,sans-serif">15</text></svg>`
  };
  /* 12-10 手機版（iPhone 主畫面 App、寬度 640 以下）：版面另走手機設計；電腦版不受影響 */
  const isPhone = () => window.matchMedia('(max-width: 640px)').matches;
  // 手機版：把次要的卡片收成一行，點了才展開（標題照原本的 h2，內容一字不改）
  function mFold(root, titles) {
    if (!isPhone() || !root) return;
    root.querySelectorAll('section').forEach(sec => {
      const h = sec.querySelector('h2');
      if (!h || !titles.some(t => h.textContent.trim().startsWith(t))) return;
      const det = document.createElement('details');
      det.className = 'm-fold';
      const sum = document.createElement('summary');
      sum.innerHTML = `<span>${esc(h.textContent.trim())}</span>${I.chev}`;
      const body = document.createElement('div');
      body.className = 'm-fold-b';
      h.remove();
      [...sec.childNodes].forEach(n => body.appendChild(n));
      det.append(sum, body);
      sec.replaceWith(det);
    });
  }

  /* ---------- 模擬考交卷後：改顯示新版成績頁，按「繼續」回到今日路徑 ---------- */
  const rawApi = T.api.bind(T);
  T.api = async function (method, url, body) {
    const res = await rawApi(method, url, body);
    if (method === 'POST' && url === '/api/mock/submit' && res && res.by_subject) {
      setTimeout(() => T.goto('v2-mock-result', res), 0); // 讓舊版 reportMock 先跑完，再換成新版頁面
    }
    return res;
  };

  /* ---------- AI 狀態 ---------- */
  T.state.ai = { configured: false, enabled: false };
  function refreshAI() { return api('GET', '/api/ai/status').then(s => { T.state.ai = s; return s; }).catch(() => T.state.ai); }
  refreshAI();
  const aiOn = () => !!(T.state.ai && T.state.ai.configured && T.state.ai.enabled);

  // 發音（12-09）：瀏覽器內建語音（Web Speech API），電腦與手機網頁版共用。英語指定英式（en-GB）、日語 ja-JP。
  // speak 一定在點擊當下同步呼叫（iOS 的限制）。任何畫面放一顆 .say-btn[data-say][data-lang] 就會念，不必各自綁事件。
  const TTS = (() => {
    const ss = window.speechSynthesis; let voices = [];
    const load = () => { try { voices = ss ? (ss.getVoices() || []) : []; } catch (e) { voices = []; } };
    if (ss) { load(); try { ss.addEventListener('voiceschanged', load); } catch (e) { ss.onvoiceschanged = load; } }
    const norm = l => String(l || '').replace('_', '-').toLowerCase();
    const pick = lang => { const L = lang.toLowerCase(), p = L.slice(0, 2); return voices.find(v => norm(v.lang) === L) || voices.find(v => norm(v.lang) === p || norm(v.lang).startsWith(p + '-')) || null; };
    // 語音清單還沒載入時（手機第一次常是空的）先顯示按鈕；載入後確定沒有這個語言的語音才隱藏
    const can = lang => !!ss && typeof SpeechSynthesisUtterance !== 'undefined' && (voices.length === 0 || !!pick(lang));
    const say = (text, lang) => {
      if (!ss || !text) return false;
      try { ss.cancel(); if (!voices.length) load(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; const v = pick(lang); if (v) u.voice = v; u.rate = 0.9; ss.speak(u); return true; } catch (e) { return false; }
    };
    return { can, say, stop: () => { try { if (ss) ss.cancel(); } catch (e) { /* 沒有語音功能 */ } } };
  })();
  const SAY_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  const sayBtn = (text, lang, label) => (lang && text && TTS.can(lang)) ? `<button type="button" class="say-btn" data-say="${esc(text)}" data-lang="${lang}" aria-label="${label || '聽發音'}" title="${label || '聽發音'}">${SAY_ICON}</button>` : '';
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest ? e.target.closest('.say-btn[data-say]') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (!TTS.say(b.dataset.say, b.dataset.lang) && T && T.toast) T.toast('這台裝置沒有可用的語音', 'err');
  }, true);

  /* ---------- 英語點字收進單詞本（沿用既有 /api/wordbook；離線英漢字典顯示中文） ---------- */
  const WB = { set: new Set(), loaded: false };
  function wbLoad() {
    if (WB.loaded) return Promise.resolve();
    return api('GET', '/api/wordbook').then(r => { WB.set = new Set((r.words || []).map(w => w.word)); WB.loaded = true; }).catch(() => { WB.loaded = true; });
  }
  // markFn(key) 決定要不要顯示「已收藏」標記；作答前一律不顯示舊標記，避免看標記就猜到答案
  // 閱讀測驗文章（111–112 歷屆英語）：標題段加粗，英文字可點
  function passageHtml(p, qid, markFn, open) {
    if (!p || !p.paras) return '';
    const rng = p.qnos && p.qnos.length ? `第 ${p.qnos[0]}–${p.qnos[p.qnos.length - 1]} 題共用` : '';
    return `<details class="psg"${open ? ' open' : ''}><summary>閱讀文章${rng ? '・' + rng : ''}</summary><div class="psg-body">${p.paras.map(x => x.h ? `<h4>${enTok(x.text, qid, markFn)}</h4>` : `<p>${enTok(x.text, qid, markFn)}</p>`).join('')}</div></details>`;
  }
  function enTok(text, qid, markFn) {
    const isMarked = markFn || (k => WB.set.has(k));
    const out = []; let cur = 0; const re = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g; let m;
    const t = String(text || '');
    while ((m = re.exec(t))) {
      out.push(esc(t.slice(cur, m.index)));
      const surface = m[0].replace(/[‘’]/g, "'");
      const key = surface.toLowerCase();
      out.push(`<span class="v2-tok${isMarked(key) ? ' marked' : ''}" data-tok="${esc(key)}" data-qid="${esc(qid || '')}" title="點一下收進單詞本">${esc(surface)}</span>`);
      cur = re.lastIndex;
    }
    out.push(esc(t.slice(cur)));
    return out.join('');
  }
  // mode：'gloss'＝學習階段（講義、公布答案後）點字看中文＋可收藏；'collect'＝作答中，只收藏、不顯示中文
  async function wbToggle(key, qid, sentence) {
    if (WB.set.has(key)) {
      const r = await api('POST', '/api/wordbook/remove', { word: key }).catch(() => null);
      if (r && r.ok !== false) WB.set.delete(key);
    } else {
      const r = await api('POST', '/api/wordbook/add', { word: key, qid, sentence: sentence || '' }).catch(() => null);
      if (r && r.ok) WB.set.add(key); else T.toast('收藏失敗', 'err');
    }
    return WB.set.has(key);
  }
  function closeGloss() { const g = document.querySelector('.v2-gloss'); if (g) g.remove(); }
  document.addEventListener('click', e => { if (!e.target.closest('.v2-gloss') && !e.target.closest('.v2-tok')) closeGloss(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeGloss(); });
  async function showGloss(sp, sentence, after) {
    closeGloss();
    const key = sp.dataset.tok;
    const box = document.createElement('div');
    box.className = 'v2-gloss'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', key + ' 的中文');
    box.innerHTML = `<div class="gw"><b>${esc(key)}</b><span class="gp"></span>${sayBtn(key, 'en-GB', '聽 ' + key + ' 的發音')}</div><div class="gz">查詢中…</div><button type="button" class="v2-btn small gc"></button>`;
    document.body.appendChild(box);
    const r = sp.getBoundingClientRect();
    const place = () => {
      const bw = box.offsetWidth, bh = box.offsetHeight;
      let left = Math.min(window.innerWidth - bw - 12, Math.max(12, r.left + r.width / 2 - bw / 2));
      let top = r.bottom + 8; if (top + bh > window.innerHeight - 12) top = r.top - bh - 8;
      box.style.left = left + 'px'; box.style.top = top + 'px';
    };
    const setBtn = () => { box.querySelector('.gc').textContent = WB.set.has(key) ? '已在單詞本（點一下移出）' : '收進單詞本'; };
    setBtn(); place();
    box.querySelector('.gc').onclick = async () => { await wbToggle(key, sp.dataset.qid, sentence); setBtn(); if (after) after(key); };
    try {
      const d = await api('GET', '/api/dict/' + encodeURIComponent(key));
      box.querySelector('.gz').innerHTML = d.found ? d.glosses.map(g => `<div>${esc(g)}</div>`).join('') + (d.base ? `<small>原形：${esc(d.base)}</small>` : '') : '<span class="v2-sub">離線字典查不到這個字</span>';
      if (d.phonetic) box.querySelector('.gp').textContent = '/' + d.phonetic + '/';
    } catch (e) { box.querySelector('.gz').textContent = '查詢失敗'; }
    place();
  }
  function wireTokens(rootEl, sentence, markFn, onToggle, mode) {
    const isMarked = markFn || (k => WB.set.has(k));
    const refresh = key => rootEl.querySelectorAll('.v2-tok[data-tok="' + key.replace(/"/g, '') + '"]').forEach(x => x.classList.toggle('marked', isMarked(key)));
    rootEl.querySelectorAll('.v2-tok').forEach(sp => {
      sp.onclick = async ev => {
        ev.preventDefault(); ev.stopPropagation();
        const key = sp.dataset.tok;
        if (mode === 'gloss') { showGloss(sp, sentence, k => { if (onToggle) onToggle(k, WB.set.has(k)); refresh(k); }); return; }
        const on = await wbToggle(key, sp.dataset.qid, sentence);
        T.toast(on ? '已收進單詞本：' + key + '（答完這題就能看中文）' : '已移出單詞本：' + key);
        if (onToggle) onToggle(key, on);
        refresh(key);
      };
    });
  }
  // 整句翻譯（連線加值）：只在學習階段提供
  function translateBtn(sentence) {
    return aiOn() ? `<button type="button" class="v2-link tr-btn" data-tr="${esc(sentence)}">整句翻譯</button><div class="tr-out" aria-live="polite"></div>` : `<span class="kbd">連線並設定 AI 後可整句翻譯</span>`;
  }
  function wireTranslate(rootEl) {
    rootEl.querySelectorAll('.tr-btn').forEach(b => {
      b.onclick = async () => {
        const out = b.nextElementSibling; out.textContent = '翻譯中…';
        try { const r = await api('POST', '/api/ai/coach', { mode: 'translate', text: b.dataset.tr }); out.textContent = r.ok ? r.text : ('目前無法翻譯（' + (r.reason || '離線') + '）'); }
        catch (e) { out.textContent = '目前無法翻譯'; }
      };
    });
  }

  /* ================= 直立圖示列 ================= */
  // short／mIcon：手機底部列用的短名稱與圖示（順序照手機版：今天、講義、題庫、單詞、我的）
  const RAIL = [
    { key: 'path', view: 'dashboard', label: '今日路徑', icon: 'path', short: '今天', mIcon: 'home', m: 1 },
    { key: 'library', view: 'v2-library', label: '講義庫', icon: 'cards', short: '講義', mIcon: 'open', m: 2 },
    { key: 'progress', view: 'v2-progress', label: '我的進度', icon: 'chart', short: '我的', mIcon: 'user', m: 5 },
    { key: 'wordbook', view: 'wordbook', label: '單詞本', icon: 'word', short: '單詞', mIcon: 'word', m: 4 },
    { key: 'appendix', view: 'v2-appendix', label: '附錄', icon: 'book', short: '題庫', mIcon: 'quiz', m: 3 }
  ];
  const RAIL_OF = { 'v2-wbtrain': 'wordbook', 'v2-library': 'library', dashboard: 'path', 'v2-run': 'path', 'v2-chapter': 'path', 'v2-mock-result': 'path', 'v2-mustread': 'path', 'v2-audio': 'path', 'v2-topic': 'library', mock: 'path', 'v2-progress': 'progress', diagnose: 'progress', wordbook: 'wordbook', settings19: 'settings' };
  let currentView = 'dashboard';

  window.buildNav = function () {
    const nav = document.getElementById('nav');
    nav.className = 'nav v2-rail';
    nav.setAttribute('aria-label', '主選單');
    // 手機版：五個鍵、圖示下面寫字；放大鏡（搜尋面板）12-10 omer 要求刪掉，設定改從「我的」右上角進
    const phone = isPhone();
    nav.classList.toggle('m-tabs', phone);
    const btn = it => phone
      ? `<button type="button" class="rail-btn" data-rail="${it.key}" data-view="${it.view}" aria-label="${esc(it.short)}">${I[it.mIcon]}<span class="lbl-s" aria-hidden="true">${esc(it.short)}</span></button>`
      : `<button type="button" class="rail-btn" data-rail="${it.key}" data-view="${it.view}" title="${esc(it.label)}" aria-label="${esc(it.label)}">${I[it.icon]}<span class="lbl">${esc(it.label)}</span></button>`;
    nav.innerHTML = phone ? RAIL.slice().sort((a, b) => a.m - b.m).map(btn).join('') :
      `<button type="button" class="rail-btn rail-brand" id="railToggle" aria-expanded="${prefs.rail ? 'true' : 'false'}" aria-label="展開或收合選單"><span class="mark logo"><img src="/app/brand/icon.svg" alt=""></span><span class="lbl"><b>考必過</b><small>116 外語領隊（英語）</small></span></button>`
      + RAIL.map(btn).join('')
      + `<span class="rail-sep"></span>`
      + `<button type="button" class="rail-btn" id="railSearch" title="搜尋（Ctrl+K）" aria-label="搜尋">${I.search}<span class="lbl">搜尋</span></button>`
      + `<button type="button" class="rail-btn" data-rail="settings" data-view="settings19" title="設定" aria-label="設定">${I.gear}<span class="lbl">設定</span></button>`;
    nav.dataset.phone = phone ? '1' : '';
    const tg = nav.querySelector('#railToggle');
    if (tg) tg.onclick = () => {
      prefs.rail = !prefs.rail; savePrefs(); applyPrefs();
      tg.setAttribute('aria-expanded', prefs.rail ? 'true' : 'false');
    };
    const rs = nav.querySelector('#railSearch');
    if (rs) rs.onclick = () => { const b = document.querySelector('.cm-open-btn'); if (b) b.click(); };
    nav.querySelectorAll('[data-view]').forEach(b => { b.onclick = () => T.goto(b.dataset.view); });
    markRail();
  };
  // 手機版專心模式：上課、作答、模擬考時收起底部列（每個畫面自己有關閉鈕）
  const FOCUS = ['v2-run', 'v2-chapter', 'v2-mloop-read', 'v2-mloop-mock', 'v2-wbtrain'];
  function markRail() {
    document.body.classList.toggle('m-focus', FOCUS.includes(currentView));
    let key = RAIL_OF[currentView] || 'appendix';
    if (key === 'settings' && isPhone()) key = 'progress';
    let activeBtn = null;
    document.querySelectorAll('.v2-rail [data-rail]').forEach(b => {
      const on = b.dataset.rail === key;
      b.classList.toggle('active', on);
      if (on) { b.setAttribute('aria-current', 'page'); activeBtn = b; } else b.removeAttribute('aria-current');
    });
    // 白色指示器滑到目前的項目（彈簧曲線）
    const nav = document.getElementById('nav');
    let ind = nav && nav.querySelector('.rail-ind');
    if (nav && !ind) { ind = document.createElement('span'); ind.className = 'rail-ind'; ind.setAttribute('aria-hidden', 'true'); nav.insertBefore(ind, nav.firstChild); }
    if (ind) {
      if (activeBtn) {
        ind.style.opacity = '1';
        // 手機版圖示列是橫的：指示器改成跟著按鈕的左右位置與寬度
        const horiz = window.matchMedia('(max-width: 640px)').matches;
        if (horiz) { ind.style.left = '0px'; ind.style.right = 'auto'; ind.style.width = activeBtn.offsetWidth + 'px'; ind.style.height = activeBtn.offsetHeight + 'px'; ind.style.transform = `translate(${activeBtn.offsetLeft}px, ${activeBtn.offsetTop}px)`; }
        else { ind.style.left = ''; ind.style.right = ''; ind.style.width = ''; ind.style.height = ''; ind.style.transform = `translateY(${activeBtn.offsetTop}px)`; }
      } else ind.style.opacity = '0';
    }
  }
  // 轉向或視窗跨過 640px：底部列換成對應的樣子
  let lastPhone = isPhone();
  window.addEventListener('resize', () => { const ph = isPhone(); if (ph !== lastPhone) { lastPhone = ph; if (window.buildNav) window.buildNav(); } markRail(); });
  /* 換頁：View Transitions。舊畫面先停著，新頁資料準備好（最多等 450ms）才一起切換；
   * 被點的卡片當「共享元素」，直接變形成新頁的第一張卡，不再先放大色塊、內容後到。 */
  let navFrom = null;
  let plainNext = false;   // 下一次換頁不用 view transition（手機滑動解鎖：墨水要飛在新頁上，不能被凍結成截圖）
  const NAV_SEL = '.rail-btn[data-view], [data-zoom], [data-go], [data-goto], .v19-tile, #goNext, #goOn, #chNext, #toDiag, .stile, [data-to]';
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest(NAV_SEL);
    if (el) navFrom = { el, t: Date.now(), rail: el.classList.contains('rail-btn') };
  }, true);
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastRender = null;
  function trackRender(name) {
    const v = (window.VIEWS || {})[name];
    if (!v || v.__tracked) return;
    const orig = v.render;
    v.render = function (root, p) { const out = orig.call(this, root, p); lastRender = Promise.resolve(out); return out; };
    v.__tracked = true;
  }
  function vtTarget() {
    return document.querySelector('#view [data-vt-dst]') || document.querySelector('#view .v2-wrap > .g-card, #view .v2-wrap > .ticket-wrap, #view .v2-wrap > section') || null;
  }
  // 11-26 階段 5：換頁動畫掛在 T.transition（core.js 的 goto 是唯一的一層），run() 會畫新畫面
  T.transition = function (name, param, run) {
    currentView = name;
    const from = navFrom && Date.now() - navFrom.t < 800 ? navFrom : null;
    navFrom = null;
    const plain = plainNext; plainNext = false;
    trackRender(name);
    const swap = () => { lastRender = null; const r = run(); window.scrollTo({ top: 0, behavior: 'instant' }); markRail(); return r; };
    if (plain || !document.startViewTransition || reducedMotion() || document.hidden) {
      const r = swap();
      if (!reducedMotion() && Element.prototype.animate) document.getElementById('view').animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      return r;
    }
    const src = from && !from.rail && from.el.isConnected ? from.el : null;
    if (src) src.style.viewTransitionName = 'vt-card';
    document.documentElement.classList.add('vt-on');
    let dst = null;
    const vt = quiet(document.startViewTransition(async () => {
      if (src) src.style.viewTransitionName = '';
      swap();
      await Promise.race([(lastRender || Promise.resolve()).catch(() => {}), new Promise(res => setTimeout(res, 450))]);
      if (src) { dst = vtTarget(); if (dst) dst.style.viewTransitionName = 'vt-card'; }
    }));
    vt.finished.catch(() => {}).finally(() => { document.documentElement.classList.remove('vt-on'); if (dst) dst.style.viewTransitionName = ''; });
  };
  // 換頁途中又換頁時，前一個轉場會被瀏覽器略過；那是正常情況，不當成錯誤
  function quiet(vt) { if (vt) { [vt.ready, vt.updateCallbackDone, vt.finished].forEach(pr => pr && pr.catch(() => {})); } return vt; }
  // 同一頁裡換階段（讀講義 → 記憶小卡 → 練習…）也用同一種淡入，不閃
  function vtSwap(fn) {
    if (!document.startViewTransition || reducedMotion()) return fn();
    quiet(document.startViewTransition(async () => { await fn(); }));
  }

  /* ---------- 小工具 ---------- */
  const SUBJ = { practice: '領隊執業實務', law: '領隊執業法規', resources: '觀光資源概要', english: '外國語（英語）' };
  const LOOP = ['理解', '編碼', '練習', '複習', '回想', '模擬'];
  const MASTER_N = 3;
  function spark(points, color) {
    const vals = points.map(Number);
    const max = Math.max(1, ...vals);
    const w = 200, h = 30;
    const xy = vals.map((v, i) => [Math.round(i * (w / Math.max(1, vals.length - 1))), Math.round(h - 3 - (v / max) * (h - 6))]);
    const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${color || '#F05A28'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function ring(pct, label) {
    const r = 56, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct)));
    return `<div class="ring" role="img" aria-label="今日完成 ${Math.round(pct * 100)}%"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="${r}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="12"/><circle class="arc" cx="66" cy="66" r="${r}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" style="--c:${c.toFixed(1)}"/></svg><div class="v2x-t"><div><b class="num">${Math.round(pct * 100)}%</b><small>${esc(label)}</small></div></div></div>`;
  }
  // 數字從 0 數到目標值（600ms，減速）；減少動態時直接顯示
  function countUp(rootEl) {
    if (reducedMotion()) return;
    rootEl.querySelectorAll('.stat .v2x-big').forEach(el => {
      const tn = el.firstChild; if (!tn || tn.nodeType !== 3) return;
      const target = parseFloat(tn.nodeValue); if (!isFinite(target) || target <= 0) return;
      const dec = (String(tn.nodeValue).split('.')[1] || '').length; const t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 600); const e = 1 - Math.pow(1 - k, 3); tn.nodeValue = (target * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }
  function greet() { const h = new Date().getHours(); return h < 11 ? '早安' : h < 18 ? '午安' : '晚安'; }
  function fmtDate() { const d = new Date(); return `${d.getMonth() + 1} 月 ${d.getDate()} 日・星期${'日一二三四五六'[d.getDay()]}`; }
  function loopBar(activeIdx, doneUpTo, extraLabel, laterSet) {
    return `<ol class="stepper" aria-label="學習閉環">${LOOP.map((l, i) => {
      const later = laterSet ? laterSet.includes(i) && i !== activeIdx : ((i === 3 || i === 5) && i !== activeIdx && i >= doneUpTo);
      const cls = i === activeIdx ? 'on' : (later ? 'later' : (i < doneUpTo ? 'done' : ''));
      const mark = cls === 'done' ? I.check.replace('<svg', '<svg width="14" height="14"') : String(i + 1);
      return `<li class="${cls}"${i === activeIdx ? ' aria-current="step"' : ''}><span class="dot">${mark}</span><span class="lb">${l}${later ? '<small>之後安排</small>' : ''}</span></li>`;
    }).join('')}${extraLabel ? `<li class="extra">${esc(extraLabel)}</li>` : ''}</ol>`;
  }

  // 12-10 手機首頁「從這裡開始」：先抖一下、撒彩花，再從這張卡展開成下一頁
  const markFrom = el => { if (el) navFrom = { el, t: Date.now(), rail: false }; };
  const plainNav = () => { plainNext = true; navFrom = null; };
  Object.assign(V2, { isPhone, mFold, markFrom, plainNav, TTS, sayBtn, SAY_ICON, I, refreshAI, aiOn, WB, wbLoad, passageHtml, enTok, wireTokens, translateBtn, wireTranslate, reducedMotion, quiet, vtSwap, SUBJ, spark, ring, greet, fmtDate, loopBar, MASTER_N, view: () => currentView });
})();
