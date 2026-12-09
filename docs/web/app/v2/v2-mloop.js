/*
 * v2-mloop.js — 考必過：錯題本＝錯題循環（12-09，取代 v2.3「連續答對 3 次自動打勾」）
 * 一輪：(a) 講義（錯題庫每一題：題目、選項、官方答案、考點速懂、所屬高頻專題）讀到底按「讀完了」
 *       (b) 模擬考（就考這些題）：答對 → 從錯題本消除；答錯 → 升一級、下一輪再考（等級不設上限）
 *       考完看結果 → 下一輪，直到錯題本清空。
 * 循環作答走 /api/v2/mistakes/loop/answer：只記在補救紀錄（tag＝錯題循環），不計分、不動 FSRS、不進預估分數與診斷。
 * 題目、選項、官方答案、考點速懂一律由伺服器從題庫取，這裡只負責顯示。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const I = V2.I;
  const SUBJ = V2.SUBJ;
  const T = V2.T;
  const V = V2.V;
  const api = (...a) => V2.api(...a);
  const esc = V2.esc;
  const SHORT = { practice: '實務', law: '法規', resources: '觀光資源', english: (window.TLE_TRACK === 'japanese' ? '日語' : '英語') };
  const skel = narrow => `<div class="v2-skel${narrow ? ' narrow' : ''}" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
  const fail = (root, e) => { root.innerHTML = `<div class="v2-wrap"><div class="g-card">載入失敗：${esc(e.message)}</div></div>`; };
  const qLabel = x => [SHORT[x.subject] || SUBJ[x.subject] || '', x.past ? `歷屆 ${x.year} 年` : `${x.year} 年`, x.no ? `第 ${x.no} 題` : ''].filter(Boolean).join('・');
  const lvTag = lv => `<span class="ml-lv${lv >= 3 ? ' hot' : ''}" title="答錯幾次就升幾級">第 ${lv} 級</span>`;
  const bar = (i, n) => `<div class="v2x-bar"><i style="--p:${n ? Math.round(i / n * 100) / 100 : 0}"></i></div>`;
  // 發音喇叭（語文科）：講義裡題目與選項都可以聽（講義本來就看得到答案，不會洩題）
  const sayLang = x => (x && x.subject === 'english') ? (window.TLE_TRACK === 'japanese' ? 'ja-JP' : 'en-GB') : null;
  const sayText = (text, fill) => { let t = String(text || '').replace(/（\d+）/g, ' ').replace(/[〔〕]/g, ''); const bl = t.match(/[_＿]{2,}/g) || []; t = t.replace(/[_＿]{2,}/g, (fill && bl.length === 1) ? ' ' + String(fill).replace(/[〔〕]/g, '') + ' ' : ' , '); return t.replace(/\s+/g, ' ').trim(); };
  const say = (text, x, label) => V2.sayBtn ? V2.sayBtn(text, sayLang(x), label) : '';
  const fmtDay = d => { if (!d) return ''; const [y, m, dd] = String(d).split('-').map(Number); const t = new Date(); const td = t.getFullYear() === y && t.getMonth() + 1 === m && t.getDate() === dd; return td ? '今天' : `${m} 月 ${dd} 日`; };

  /* 一輪的三個步驟 */
  function steps(phase) {
    const at = { handout: 0, wait: 1, mock: 1, done: 2 }[phase];
    const L = ['讀講義', '模擬考', '看結果'];
    return `<ol class="ml-steps" aria-label="這一輪的步驟">${L.map((t, i) => `<li class="${i < at ? 'done' : (i === at ? 'on' : '')}"${i === at ? ' aria-current="step"' : ''}><b class="num">${i + 1}</b>${t}</li>`).join('')}</ol>`;
  }
  function levelStrip(levels) {
    const ks = Object.keys(levels || {}).map(Number).sort((a, b) => a - b);
    if (!ks.length) return '';
    return `<div class="ml-levels" aria-label="各級題數">${ks.map(k => `<div class="ml-lvbox${k >= 3 ? ' hot' : ''}"><span>第 ${k} 級</span><b class="num">${levels[k]}<small>題</small></b></div>`).join('')}</div>`;
  }

  /* ================= 錯題本首頁 ================= */
  async function renderMistakes(root) {
    root.innerHTML = skel();
    let d;
    try { d = await api('GET', '/api/v2/mistakes'); } catch (e) { return fail(root, e); }
    const r = d.round;
    const act = d.items.filter(x => x.status === 'active');
    const done = d.items.filter(x => x.status === 'cleared');
    let hero;
    if (d.empty) {
      hero = `<section class="g-card o-card mk-hero ml-hero"><div><span class="v2x-chip">${d.cleared ? `已消除 ${d.cleared} 題` : '錯題本'}</span>
        <h2>${d.cleared ? '錯題本清空了' : '目前沒有錯題'}</h2>
        <p>${d.cleared ? `${r ? `一共考了 ${r.no} 輪，` : ''}每一題都在錯題循環的模擬考答對了。之後練習再答錯的題，會以第 1 級回到這裡。` : '練習或模擬考答錯的題會自動收進來，之後一輪一輪讀講義、考模擬，答對才消除。'}</p></div></section>`;
    } else {
      const ph = r.phase;
      const title = ph === 'handout' ? `第 ${r.no} 輪：先讀講義` : (ph === 'wait' ? `第 ${r.no} 輪：講義讀完了，${fmtDay(r.mock_ready_on)}再考` : `第 ${r.no} 輪：講義讀完了，開始模擬考`);
      const desc = ph === 'handout'
        ? `這一輪 ${r.total} 題。講義列出每一題的題目、選項、官方答案和考點速懂，讀到最後按「讀完了」，隔天再考這 ${r.total} 題。`
        : (ph === 'wait'
          ? `模擬考隔天才開，考的是記住了沒有，不是剛讀完的短期記憶。${fmtDay(r.mock_ready_on)}回來考這 ${r.total} 題（題目順序、選項位置都會打亂）。`
          : `就考講義裡的 ${r.total} 題${r.answered ? `，已經答了 ${r.answered} 題` : ''}，題目順序和選項位置都打亂過。答對的題從錯題本消除；答錯的升一級，下一輪再讀、再考。`);
      const btn = ph === 'handout' ? '讀這一輪的講義' : (ph === 'wait' ? '再看一次講義' : (r.answered ? `繼續模擬考（${r.answered}/${r.total}）` : '開始模擬考'));
      hero = `<section class="g-card o-card mk-hero ml-hero"><div><span class="v2x-chip">第 ${r.no} 輪・還有 ${d.active} 題</span>
        <h2>${esc(title)}</h2><p>${esc(desc)}</p>${steps(ph)}</div>
        <button type="button" class="v2-btn white go" id="mlGo">${btn}</button></section>`;
    }
    const last = d.last;
    const row = x => `<div class="mk-row${x.status === 'cleared' ? ' done' : ''}">
        <div class="mk-main"><p class="mk-stem">${esc(x.stem)}</p><span class="mk-meta">${esc(qLabel(x))}${x.status === 'cleared'
          ? (x.cleared_by === 'migrated' ? '・舊版已熟，直接算消除' : '・循環模擬考答對，已消除')
          : (x.in_round ? '・這一輪會考' : '・下一輪才加入（這一輪開始後才答錯）')}${x.rejoined ? '・消除後又答錯，重新從第 1 級開始' : ''}</span></div>
        ${x.status === 'active' ? lvTag(x.level) : ''}</div>`;
    root.innerHTML = `<div class="v2-wrap">
      <div class="v2-head"><div><p class="v2-sub">答錯的題都在這裡。一輪＝讀講義 → 模擬考：答對才消除，答錯升一級，一輪一輪考到清空為止</p><h1 class="v2-h1">錯題本</h1></div></div>
      ${hero}
      ${d.active ? `<section class="g-card ml-stat"><div class="mr-sh"><h2 class="v2-h2">各級題數</h2><span class="v2-sub">錯一次在第 1 級，循環模擬考每答錯一次升一級（不設上限）</span></div>
        ${levelStrip(d.levels)}${d.waiting_next ? `<p class="v2-sub" style="margin:10px 0 0">有 ${d.waiting_next} 題是這一輪開始後才答錯的，下一輪以第 1 級加入。</p>` : ''}</section>` : ''}
      ${last ? `<section class="g-card tight ml-last"><div class="v2x-row"><span><b>第 ${last.no} 輪結果</b>　${last.n} 題中答對 ${last.ok} 題（已消除）、答錯 ${last.n - last.ok} 題（升一級）</span><button type="button" class="v2-btn small" data-res="${last.no}">看結果</button></div></section>` : ''}
      ${act.length ? `<h2 class="v2-h2 mk-sep">還在錯題本（${act.length}）</h2><section class="g-card mk-list" aria-label="還在錯題本的題">${act.map(row).join('')}</section>` : ''}
      ${done.length ? `<details class="fold ml-cleared"><summary>已消除（${done.length}）</summary><div><section class="mk-list" aria-label="已消除的題">${done.map(row).join('')}</section></div></details>` : ''}
      <p class="disclaim">${esc(d.note || '')}</p>
    </div>`;
    const go = root.querySelector('#mlGo');
    if (go) { go.onclick = () => T.goto(r.phase === 'mock' ? 'v2-mloop-mock' : 'v2-mloop-read'); }
    root.querySelectorAll('[data-res]').forEach(b => { b.onclick = () => T.goto('v2-mloop-result', { round: Number(b.dataset.res) }); });
  }

  /* ================= (a) 講義 ================= */
  function teachHtml(t) {
    if (!t) return '';
    let h = `<div class="teach">
      ${t.point ? `<div class="v2x-row"><b>考點</b><span><b>${esc(t.point)}</b></span></div>` : ''}
      ${(t.steps || []).length ? `<div class="v2x-row"><b>解題步驟</b><ol>${t.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
      ${t.contrast ? `<div class="v2x-row"><b>易混辨析</b><span>${esc(t.contrast)}</span></div>` : ''}
      ${t.memo ? `<div class="v2x-row"><b>記憶法</b><span><span class="memo-chip">${esc(t.memo)}</span></span></div>` : ''}
      ${t.official_note ? `<div class="v2x-row"><b>官方說明</b><span>${esc(t.official_note)}</span></div>` : ''}
      ${t.currency && t.currency.status && t.currency.status !== 'ok' ? `<div class="v2x-row"><b>法規時效</b><span>考試答案依官方公布為準；現行規定：${esc(t.currency.now || '已有修正')}</span></div>` : ''}
      ${(t.basis || []).length ? `<div class="v2x-row"><b>依據</b><span>${t.basis.map(b => `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.label || b.url)}</a>`).join('<br>')}</span></div>` : ''}
    </div>`;
    if ((t.extend || []).length) h += `<details class="fold"><summary>延伸：為什麼是這樣</summary><div>${t.extend.map(x => typeof x === 'string' ? `<p>${esc(x)}</p>` : `<p>${esc(x.text || '')}${x.url ? `<br><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label || x.url)}</a>` : ''}</p>`).join('')}</div></details>`;
    return h;
  }
  function psgHtml(p, id, open) {
    if (!p) return '';
    if (p.paras) return V2.passageHtml(p, id, () => false, !!open);
    return `<details class="psg"><summary>閱讀文章</summary><div class="psg-body">${String(p).split(/\n\s*\n/).map(x => `<p>${esc(x)}</p>`).join('')}</div></details>`;
  }
  function handoutCard(x, i, n) {
    const keys = ['A', 'B', 'C', 'D', 'E'].filter(k => x.options[k] !== undefined);
    const acc = x.answer || [];
    const off = [];
    if (x.rule_message) off.push(x.rule_message);
    if (x.original_answer && x.display_answer && x.original_answer !== x.display_answer) off.push(`官方答案備註：原答案欄為 ${x.original_answer}，依備註以 ${x.display_answer} 為準`);
    return `<article class="g-card read ml-q" id="mlq-${esc(x.id)}" aria-label="第 ${i + 1} 題">
      <div class="v2x-q-meta"><span>${i + 1} / ${n}・${esc(qLabel(x))}</span>${lvTag(x.level)}</div>
      ${psgHtml(x.passage, x.id, true)}
      <p class="q-stem">${esc(x.stem)}${say(sayText(x.stem, acc.length === 1 ? x.options[acc[0]] : ''), x, '聽題目的發音')}</p>
      <div class="opts" role="list">${keys.map(k => `<div role="listitem" class="opt2 ${acc.includes(k) ? 'right' : 'dim'}"><span class="k">${k}</span><span class="tx">${esc(x.options[k])}</span>${say(sayText(x.options[k]), x, '聽選項 ' + k + ' 的發音')}<span class="tg">${acc.includes(k) ? '官方答案' : ''}</span></div>`).join('')}</div>
      <div class="v2x-verdict ok ml-ans">官方答案 ${esc(acc.join('、'))}${off.length ? `<span>${off.map(esc).join('・')}</span>` : ''}</div>
      ${teachHtml(x.teaching)}
      <div data-tpq="${esc(x.id)}"></div>
    </article>`;
  }
  async function renderRead(root) {
    root.innerHTML = skel(true);
    let d;
    try { d = await api('GET', '/api/v2/mistakes/loop/handout'); } catch (e) { return fail(root, e); }
    if (!d.round || (d.round.phase !== 'handout' && d.round.phase !== 'wait')) return T.goto(d.round && d.round.phase === 'mock' ? 'v2-mloop-mock' : 'mistakes');
    const waiting = d.round.phase === 'wait';
    const n = d.items.length;
    root.innerHTML = `<div class="v2-wrap narrow">
      <div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">錯題本・第 ${d.round.no} 輪講義</div><b style="font-size:18px" id="mlPos">讀到第 1 / ${n} 題</b></div>
        <button type="button" class="x-btn" aria-label="回錯題本" id="mlX">${I.x}</button></div><div id="mlBar">${bar(0, n)}</div></div>
      <section class="g-card o-card mk-hero"><div><span class="v2x-chip">讀完這 ${n} 題就考這 ${n} 題</span><h2>第 ${d.round.no} 輪講義</h2>
        <p>${waiting ? `講義已經讀完，模擬考${fmtDay(d.round.mock_ready_on)}才開；這裡可以再看一次。` : '每一題都附官方答案和考點速懂；有對應的高頻專題時，下面有「看整篇」。讀到最後按「讀完了」，隔天再考這一輪（不是靠剛讀完的短期記憶）。'}</p>${steps(d.round.phase)}</div></section>
      ${d.items.map((x, i) => handoutCard(x, i, n)).join('')}
      <section class="g-card tight" id="mlEnd"><div class="q-foot"><span class="kbd">${waiting ? `模擬考${fmtDay(d.round.mock_ready_on)}開` : `這 ${n} 題都讀過了嗎？`}</span>${waiting ? `<button type="button" class="v2-btn" id="mlBackHome">回錯題本</button>` : `<button type="button" class="v2-btn go" id="mlRead">讀完了，明天來考</button>`}</div></section>
    </div>`;
    const bh = root.querySelector('#mlBackHome'); if (bh) bh.onclick = () => T.goto('mistakes');
    root.querySelector('#mlX').onclick = () => T.goto('mistakes');
    // 讀到第幾題（看得到哪一題就算讀到哪一題）
    if ('IntersectionObserver' in window) {
      let max = 0;
      const io = new IntersectionObserver(es => {
        es.forEach(e => { if (!e.isIntersecting) return; const k = [...root.querySelectorAll('.ml-q')].indexOf(e.target); if (k + 1 > max) max = k + 1; });
        const pos = root.querySelector('#mlPos'); if (!pos) { io.disconnect(); return; }
        pos.textContent = `讀到第 ${Math.max(1, max)} / ${n} 題`; root.querySelector('#mlBar').innerHTML = bar(max, n);
      }, { threshold: 0.25 });
      root.querySelectorAll('.ml-q').forEach(el => io.observe(el));
    }
    const rb = root.querySelector('#mlRead');
    if (rb) rb.onclick = async (ev) => {
      ev.currentTarget.disabled = true;
      try { await api('POST', '/api/v2/mistakes/loop/read', { round: d.round.no }); } catch (e) { T.toast(e.message, 'err'); ev.currentTarget.disabled = false; return; }
      T.goto('v2-mloop-mock');
    };
  }

  /* ================= (b) 模擬考 ================= */
  async function renderMock(root) {
    root.innerHTML = skel(true);
    let d;
    // 先看目前在哪一步（不會出錯的摘要）：還沒讀講義就回講義頁、沒有錯題就回錯題本，不直接打模擬考 API
    try {
      const s = await api('GET', '/api/v2/mistakes');
      if (s.empty || !s.round) return T.goto('mistakes');
      if (s.round.phase === 'handout') return T.goto('v2-mloop-read');
      if (s.round.phase === 'done') return T.goto('v2-mloop-result', { round: s.round.no });
      if (s.round.phase === 'wait') {
        const r = s.round;
        root.innerHTML = `<div class="v2-wrap narrow"><section class="g-card o-card v2x-hero" style="min-height:0"><span class="v2x-chip">第 ${r.no} 輪・${r.total} 題</span>
          <h2>講義讀完了，${fmtDay(r.mock_ready_on)}再考</h2>
          <p class="v2-sub" style="color:#fff">隔一天才考，考的是真的記住了沒有，不是剛讀完的短期記憶。到時候題目順序和選項位置都會打亂。</p>${steps('wait')}
          <div class="hero-actions"><button type="button" class="v2-btn white" id="mlReread" style="background:#fff;color:#17120F">再看一次講義</button><button type="button" class="v2-btn ghost" id="mlHome" style="color:#fff;border-color:rgba(255,255,255,.5)">回錯題本</button></div></section>
          <p class="disclaim">真的想現在考？<button type="button" class="v2-link" id="mlForce">現在就考這一輪</button>（會比較像在考短期記憶）</p></div>`;
        root.querySelector('#mlReread').onclick = () => T.goto('v2-mloop-read');
        root.querySelector('#mlHome').onclick = () => T.goto('mistakes');
        root.querySelector('#mlForce').onclick = async (ev) => {
          ev.currentTarget.disabled = true;
          try { await api('POST', '/api/v2/mistakes/loop/mock/open', { round: r.no, force: true }); } catch (e) { T.toast(e.message, 'err'); ev.currentTarget.disabled = false; return; }
          renderMock(root);
        };
        return;
      }
    } catch (e) { return fail(root, e); }
    try { d = await api('GET', '/api/v2/mistakes/loop/mock'); } catch (e) {
      if (/講義/.test(e.message)) return T.goto('v2-mloop-read');
      return fail(root, e);
    }
    const no = d.round.no; const n = d.items.length;
    let queue = d.items.filter(x => !x.answered); let done = n - queue.length; let busy = false;
    root.innerHTML = `<div class="v2-wrap narrow" id="mlWrap"></div>`;
    const wrap = root.querySelector('#mlWrap');
    function paint() {
      const x = queue[0];
      if (!x) return T.goto('v2-mloop-result', { round: no });
      const orig = ['A', 'B', 'C', 'D', 'E'].filter(k => x.options[k] !== undefined);
      const keys = (x.order && x.order.length === orig.length) ? x.order : orig; // 畫面順序（洗過）；按鈕送回原本的代號
      const shown = i => orig[i]; // 畫面上重新編號 A、B、C、D
      wrap.innerHTML = `<div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">錯題本・第 ${no} 輪模擬考</div><b style="font-size:18px">第 ${done + 1} / ${n} 題</b></div>
          <button type="button" class="x-btn" aria-label="先離開，之後接著考" id="mlX">${I.x}</button></div>${bar(done, n)}</div>
        <section class="g-card read" aria-live="polite"><div class="v2x-q-meta"><span>${esc(qLabel(x))}</span><span>考完才公布對錯</span></div>
          ${psgHtml(x.passage, x.id)}
          <p class="q-stem">${esc(x.stem)}</p>
          <div class="opts" role="group" aria-label="選項">${keys.map((k, i) => `<button type="button" class="opt2" data-k="${k}" data-pos="${shown(i)}" aria-label="選項 ${shown(i)}：${esc(x.options[k])}"><span class="k">${shown(i)}</span><span class="tx">${esc(x.options[k])}</span><span class="tg"></span></button>`).join('')}</div>
          <p class="kbd" style="margin:12px 0 0">按 1–4 或 A–D 作答・選項位置已打亂・這裡的作答不計分、不影響複習排程</p></section>`;
      wrap.querySelector('#mlX').onclick = () => T.goto('mistakes');
      wrap.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => pick(b.dataset.k); });
    }
    async function pick(k) {
      if (busy || !queue[0] || !document.body.contains(wrap)) return;
      busy = true;
      wrap.querySelectorAll('[data-k]').forEach(b => { b.disabled = true; if (b.dataset.k === k) b.classList.add('picked'); });
      let r;
      try { r = await api('POST', '/api/v2/mistakes/loop/answer', { round: no, questionId: queue[0].id, pick: k }); }
      catch (e) { T.toast(e.message, 'err'); busy = false; paint(); return; }
      queue.shift(); done++; busy = false;
      if (r.round_done) { window.removeEventListener('keydown', onKey); return T.goto('v2-mloop-result', { round: no }); }
      paint();
    }
    function onKey(e) {
      if (!document.body.contains(wrap)) { window.removeEventListener('keydown', onKey); return; }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const map = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', a: 'A', b: 'B', c: 'C', d: 'D' };
      const pos = map[String(e.key).toLowerCase()];
      const btn = pos && wrap.querySelector(`[data-pos="${pos}"]`);
      if (btn) { e.preventDefault(); pick(btn.dataset.k); }
    }
    window.addEventListener('keydown', onKey);
    paint();
  }

  /* ================= 一輪的結果 ================= */
  async function renderResult(root, param) {
    root.innerHTML = skel(true);
    let no = param && param.round;
    let d;
    if (!no) {
      // 沒指定哪一輪（例如直接打開這一頁）：先用摘要確認有沒有考過，沒有就說明並回錯題本，不打結果 API
      let s; try { s = await api('GET', '/api/v2/mistakes'); } catch (e) { return fail(root, e); }
      if (!s.last) {
        root.innerHTML = `<div class="v2-wrap narrow"><section class="g-card o-card v2x-hero" style="min-height:0"><span class="v2x-chip">錯題本</span>
          <h2>還沒有考過任何一輪</h2><p>錯題循環是先讀講義、再考這些題；考完第一輪，這裡才會有結果。</p>
          <button type="button" class="v2-btn white" id="mlBack">回錯題本</button></section></div>`;
        root.querySelector('#mlBack').onclick = () => T.goto('mistakes');
        return;
      }
      no = s.last.no;
    }
    try { d = await api('GET', '/api/v2/mistakes/loop/result?round=' + encodeURIComponent(no)); } catch (e) { return fail(root, e); }
    const h = d.result; const ok = h.items.filter(x => x.ok); const bad = h.items.filter(x => !x.ok);
    const more = d.active > 0;
    const item = x => `<div class="mk-row${x.ok ? ' done' : ''}">
      <span class="ml-mark ${x.ok ? 'ok' : 'bad'}" aria-hidden="true">${x.ok ? '✓' : '✗'}</span>
      <div class="mk-main"><p class="mk-stem">${esc(x.stem)}</p>
        <span class="mk-meta">${esc(qLabel(x))}${x.ok ? '・已從錯題本消除' : `・升到第 ${x.level_after} 級`}</span>
        <span class="mk-meta">你選 ${esc(x.pick || '—')}${x.pick && x.options && x.options[x.pick] ? `「${esc(String(x.options[x.pick]).slice(0, 40))}」` : ''}・官方答案 ${esc((x.answer || []).join('、'))}${(x.answer || []).length === 1 && x.options && x.options[x.answer[0]] ? `「${esc(String(x.options[x.answer[0]]).slice(0, 40))}」` : ''}</span></div></div>`;
    root.innerHTML = `<div class="v2-wrap narrow">
      <section class="g-card o-card v2x-hero" style="min-height:0"><span class="v2x-chip">第 ${h.no} 輪模擬考結果</span>
        <h2>${h.ok} / ${h.n} 題答對</h2>
        <p class="v2-sub" style="color:#fff">${ok.length ? `${ok.length} 題從錯題本消除。` : ''}${bad.length ? `${bad.length} 題升一級，留到下一輪再讀、再考。` : ''}${!more ? '錯題本已經清空了。' : `錯題本還有 ${d.active} 題${d.waiting_next ? `（含這一輪期間新答錯的 ${d.waiting_next} 題）` : ''}。`}</p>
        ${steps('done')}
        <div class="hero-actions">${more ? `<button type="button" class="v2-btn white go" id="mlNext" style="background:#fff;color:#17120F">開始下一輪：讀講義</button>` : ''}
          <button type="button" class="v2-btn ghost" id="mlBack" style="color:#fff;border-color:rgba(255,255,255,.5)">回錯題本</button></div></section>
      ${bad.length ? `<h2 class="v2-h2 mk-sep">升一級（${bad.length}）</h2><section class="g-card mk-list" aria-label="答錯的題">${bad.map(item).join('')}</section>` : ''}
      ${ok.length ? `<h2 class="v2-h2 mk-sep">消除（${ok.length}）</h2><section class="g-card mk-list" aria-label="答對的題">${ok.map(item).join('')}</section>` : ''}
      <p class="disclaim">錯題循環的作答只記在補救紀錄，不計分、不影響複習排程、預估分數與診斷。</p>
    </div>`;
    const nx = root.querySelector('#mlNext'); if (nx) { nx.onclick = () => T.goto('v2-mloop-read'); nx.focus(); }
    root.querySelector('#mlBack').onclick = () => T.goto('mistakes');
  }

  V.mistakes = { id: 'mistakes', label: '錯題本', icon: '', render: renderMistakes };
  V['v2-mloop-read'] = { id: 'v2-mloop-read', label: '錯題本講義', icon: '', hidden: true, render: renderRead };
  V['v2-mloop-mock'] = { id: 'v2-mloop-mock', label: '錯題本模擬考', icon: '', hidden: true, render: renderMock };
  V['v2-mloop-result'] = { id: 'v2-mloop-result', label: '錯題本結果', icon: '', hidden: true, render: renderResult };
  Object.assign(V2, { renderMistakes });
})();
