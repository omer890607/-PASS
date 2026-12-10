/*
 * v2-library.js — 領隊考試通 v2 介面：講義庫（入境章收集冊）、章抽屜、我的進度
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const I = V2.I;
  const SUBJ = V2.SUBJ;
  const T = V2.T;
  const api = (...a) => V2.api(...a);
  const esc = V2.esc;
  const quiet = (...a) => V2.quiet(...a);
  const reducedMotion = (...a) => V2.reducedMotion(...a);
  const vtSwap = (...a) => V2.vtSwap(...a);

  /* ================= 講義庫：每一節都是一個可單獨閱讀的模組 ================= */
  let libSubj = 'all';
  let libMode = 'book'; // 11-27：集章冊／高頻專題
  /* ================= 講義庫＝入境章收集冊：一個考點一枚章，一節一片拼圖 ================= */
  const BOOK = [['practice', '領隊執業實務'], ['law', '領隊執業法規'], ['resources', '觀光資源概要'], ['english', '外國語（英語）'], ['past', '111–112 年歷屆真題']];
  function kpStampData(k) { return { id: k.id, title: k.title, subject: k.subject, tier: k.tier, past: !!k.past, completed_at: k.completed_at, sections: (k.modules || []).map(m => ({ status: m.status, done_at: m.done_at })) }; }
  const PIECE = 'M4 8h5.5c-.8-2.6.6-4.6 2.5-4.6s3.3 2 2.5 4.6H20v5.5c2.6-.8 4.6.6 4.6 2.5s-2 3.3-4.6 2.5V24H4z';
  function pieceIcon(st) {
    const fill = st === 'done' ? 'var(--ink)' : 'none';
    const stroke = st === 'doing' ? 'var(--o)' : 'var(--ink)';
    return `<svg class="pc-ic" viewBox="0 0 28 28" aria-hidden="true"><path d="${PIECE}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" ${st === 'todo' ? 'stroke-dasharray="2.5 2.5" stroke-opacity=".5"' : ''}/></svg>`;
  }
  async function renderLibrary(root) {
    if (libMode === 'topics' && V2.renderTopicList) return V2.renderTopicList(root, () => { libMode = 'book'; vtSwap(() => renderLibrary(root)); });
    root.innerHTML = `<div class="v2-skel" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    let d;
    let nr = null;
    try { [d, nr] = await Promise.all([api('GET', '/api/path/chapters'), api('GET', '/api/narration').catch(() => null)]); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">載入失敗：${esc(e.message)}</div></div>`; return; }
    // 12-09 口播入口（omer 在手機講義庫找不到口播）：各科集數，點了到該科「開始前必讀」的口播
    const nrBy = {}; ((nr && nr.episodes) || []).forEach(e => { nrBy[e.subject] = nrBy[e.subject] || { n: 0, sec: 0 }; nrBy[e.subject].n++; nrBy[e.subject].sec += e.sec || 0; });
    const nrSubs = BOOK.filter(([g]) => nrBy[g] && (libSubj === 'all' || libSubj === g));
    const nrCard = nrSubs.length ? `<section class="g-card lb-nr" aria-labelledby="lbNrT"><div><span class="v2-label">口播・開車、通勤也能聽</span><h2 id="lbNrT" class="v2-h2">用聽的把各科重點記住</h2><p class="v2-sub">兩位主持人一問一答，內容和「開始前必讀」一致，一集聽完自動接下一集。</p></div>
      <div class="lb-nr-subs">${nrSubs.map(([g, name]) => `<button type="button" class="lb-nr-sub" data-nr-subj="${g}" aria-label="聽${esc(name)}口播，${nrBy[g].n} 集"><b>${esc(name.replace('領隊執業', '').replace('外國語（英語）', '英語'))}</b><small>${nrBy[g].n} 集・約 ${Math.max(1, Math.round(nrBy[g].sec / 60))} 分鐘</small></button>`).join('')}</div></section>` : '';
    const order = {}; d.items.forEach((k, i) => { order[k.id] = i + 1; });
    const full = d.items.filter(k => k.sections && k.sections_done === k.sections).length;
    const tabs = [['all', '全部']].concat(BOOK.map(([k, l]) => [k, l.replace('領隊執業', '').replace('外國語（英語）', '英語').replace('111–112 年', '').replace('概要', '')]));
    const groupOf = k => k.past ? 'past' : k.subject;
    const tile = k => {
      const n = k.sections || 0, dn = k.sections_done || 0;
      const state = n && dn === n ? 'complete' : dn ? 'partial' : 'empty';
      return `<button type="button" class="stile ${state}" data-kp="${esc(k.id)}" aria-label="${esc(k.title)}，已拼上 ${dn} / ${n} 片${state === 'complete' ? '，已集滿' : ''}，查看各節">
        <span class="no">No.${String(order[k.id]).padStart(2, '0')}</span>${TLEStamp.svg(kpStampData(k), { uid: 'lb' })}
        <span class="tt">${esc(k.past ? k.title.replace('111–112 年歷屆真題・', '歷屆・') : k.title)}</span><span class="pcs">${dn} / ${n} 片</span></button>`;
    };
    const groups = BOOK.filter(([g]) => libSubj === 'all' || libSubj === g).map(([g, name]) => {
      const ks = d.items.filter(k => groupOf(k) === g);
      if (!ks.length) return '';
      const kFull = ks.filter(k => k.sections && k.sections_done === k.sections).length;
      const pDone = ks.reduce((a, k) => a + (k.sections_done || 0), 0), pAll = ks.reduce((a, k) => a + (k.sections || 0), 0);
      return `<section class="g-card pp-page" aria-label="${esc(name)}"><div class="pp-page-head"><h2 class="v2-h2">${esc(name)}</h2><span>集滿 <b class="num">${kFull}</b> / ${ks.length} 枚，拼上 <b class="num">${pDone}</b> / ${pAll} 片</span></div>
        <div class="stamp-grid">${ks.map(tile).join('')}</div></section>`;
    }).join('');
    root.innerHTML = `<div class="v2-wrap">
      <div class="pp-head"><div><p class="v2-sub">一章（一個考點）是一枚入境章。讀完一節拼上一片，整章讀完就蓋上日期。</p><h1 class="v2-h1">講義庫</h1></div>
        <div class="pp-tally"><div><b>${full}<small>/${d.items.length}</small></b><span>枚集滿</span></div><div><b>${d.sections_done || 0}<small>/${d.sections_total || 0}</small></b><span>片拼上</span></div></div></div>
      <div class="seg" role="group" aria-label="講義庫檢視" style="align-self:flex-start"><button type="button" data-lm="book" aria-pressed="true" class="on">集章冊</button><button type="button" data-lm="topics" aria-pressed="false">高頻專題</button></div>
      <div class="seg" role="group" aria-label="科目" style="align-self:flex-start">${tabs.map(([k, l]) => `<button type="button" data-s="${k}" aria-pressed="${libSubj === k}" class="${libSubj === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${nrCard}
      ${groups}
    </div>`;
    root.querySelectorAll('[data-nr-subj]').forEach(b => { b.onclick = () => T.goto('v2-mustread', { id: b.dataset.nrSubj, nr: true }); });
    root.querySelectorAll('.seg button[data-s]').forEach(b => { b.onclick = () => { libSubj = b.dataset.s; vtSwap(() => renderLibrary(root)); }; });
    root.querySelectorAll('[data-lm]').forEach(b => { b.onclick = () => { if (b.dataset.lm === 'topics') { libMode = 'topics'; vtSwap(() => renderLibrary(root)); } }; });
    root.querySelectorAll('.stile').forEach(b => { b.onclick = () => openStampDrawer(d.items.find(k => k.id === b.dataset.kp), order, b); });
  }
  function openStampDrawer(k, order, fromEl) {
    if (!k) return;
    const n = k.sections || 0, dn = k.sections_done || 0, complete = n && dn === n;
    const subjName = k.past ? '111–112 年歷屆真題' : (SUBJ[k.subject] || '');
    const firstTodo = (k.modules || []).find(m => m.status !== 'done');
    const html = `<div class="drawer-bg"></div><aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="dwT">
      <div class="dw-top"><span class="dw-meta"><span class="num">No.${String(order[k.id]).padStart(2, '0')}</span>　${esc(subjName)}　${esc(k.tier_label || '')}</span><button type="button" class="x-btn" id="dwX" aria-label="關閉">${I.x}</button></div>
      <div class="dw-stamp">${TLEStamp.svg(kpStampData(k), { uid: 'dw' })}</div>
      <div><h2 id="dwT">${esc(k.title)}</h2><p class="dw-meta" style="margin:6px 0 0">${complete ? `${n} 片都拼上了，${esc(TLEStamp.fmtDate(k.completed_at))} 集滿` : `已拼上 ${dn} / ${n} 片，共 ${k.question_count} 題`}</p></div>
      ${k.summary ? `<p class="dw-sum">${esc(k.summary)}</p>` : ''}
      <ul class="pc-list">${(k.modules || []).map(m => `<li>${pieceIcon(m.status)}<span class="pc-t"><b>第 ${m.no} 節：${esc(m.name)}</b><span>${m.count} 題${m.status === 'done' ? `，${esc(TLEStamp.fmtDate(m.done_at))} 讀完` : m.status === 'doing' ? '，讀到一半' : ''}</span></span><button type="button" class="v2-btn small" data-read="${esc(m.id)}">讀講義</button></li>`).join('')}</ul>
      ${firstTodo ? `<button type="button" class="v2-btn go" id="dwGo">${firstTodo.status === 'doing' ? `接著讀第 ${firstTodo.no} 節` : `開始讀第 ${firstTodo.no} 節`}</button>` : ''}
    </aside>`;
    const host = document.createElement('div'); host.id = 'stampDrawer';
    const srcSvg = fromEl && fromEl.querySelector('.stamp');
    const open = () => { document.body.appendChild(host); host.innerHTML = html; const dst = host.querySelector('.dw-stamp .stamp'); if (srcSvg && dst) { srcSvg.style.viewTransitionName = ''; dst.style.viewTransitionName = 'vt-stamp'; } };
    if (srcSvg && document.startViewTransition && !reducedMotion()) {
      srcSvg.style.viewTransitionName = 'vt-stamp';
      quiet(document.startViewTransition(open)).finished.catch(() => {}).finally(() => { const dst = host.querySelector('.dw-stamp .stamp'); if (dst) dst.style.viewTransitionName = ''; });
    } else open();
    const close = () => {
      document.removeEventListener('keydown', onKey);
      const dst = host.querySelector('.dw-stamp .stamp');
      const done = () => { host.remove(); if (fromEl && fromEl.isConnected) fromEl.focus(); };
      if (dst && srcSvg && srcSvg.isConnected && document.startViewTransition && !reducedMotion()) {
        dst.style.viewTransitionName = 'vt-stamp';
        quiet(document.startViewTransition(() => { done(); srcSvg.style.viewTransitionName = 'vt-stamp'; })).finished.catch(() => {}).finally(() => { srcSvg.style.viewTransitionName = ''; });
      } else done();
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    const wire = () => {
      const x = host.querySelector('#dwX'); if (!x) return requestAnimationFrame(wire);
      x.onclick = close; x.focus();
      host.querySelector('.drawer-bg').onclick = close;
      host.querySelectorAll('[data-read]').forEach(b => { b.onclick = () => { host.remove(); document.removeEventListener('keydown', onKey); T.goto('v2-chapter', { id: b.dataset.read, read: true }); }; });
      const g = host.querySelector('#dwGo'); if (g) g.onclick = () => { host.remove(); document.removeEventListener('keydown', onKey); T.goto('v2-chapter', firstTodo.id); };
    };
    wire();
  }

  /* ================= 我的進度 ================= */
  async function renderProgress(root) {
    root.innerHTML = `<div class="v2-skel" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    const [d, pp, ch, mh, rt, bt] = await Promise.all([
      api('GET', '/api/path/today').catch(() => null),
      api('GET', '/api/diagnosis/pass-probability').catch(() => null),
      api('GET', '/api/path/chapters').catch(() => ({ items: [] })),
      api('GET', '/api/mock/history').catch(() => ({ history: [] })),
      api('GET', '/api/path/retention').catch(() => null),
      api('GET', '/api/path/backtest').catch(() => null)
    ]);
    const est = d && d.stats.estimate;
    const mockMode = (d && d.settings && d.settings.mock_mode) || 'split';
    const rw = (rt && rt.weeks) || [];
    const rMax = rw.reduce((m, w) => Math.max(m, w.n), 0);
    const retHtml = rw.length ? `<div class="ret-list">${rw.map((w, i) => `<div class="sbar"><span>${esc(w.monday.slice(5).replace('-', '/'))} 那週<small class="sb-split">${w.n} 題</small></span><div class="track"><i style="--p:${(w.rate || 0) / 100}"></i></div><b class="num">${w.rate === null ? '—' : w.rate + '%'}</b></div>`).join('')}</div>
        ${rw.length >= 2 && rw[rw.length - 1].n >= 10 && rw[rw.length - 2].n >= 10 ? `<p class="v2-sub" style="margin:0">${rw[rw.length - 1].rate > rw[rw.length - 2].rate ? `比上一週高 ${rw[rw.length - 1].rate - rw[rw.length - 2].rate} 個百分點。` : rw[rw.length - 1].rate < rw[rw.length - 2].rate ? `比上一週低 ${rw[rw.length - 2].rate - rw[rw.length - 1].rate} 個百分點；多做「隔一節再考」和到期複習，別跳過。` : '和上一週一樣。'}</p>` : '<p class="v2-sub" style="margin:0">每週至少 10 題才比較兩週的高低。</p>'}`
      : '<p class="v2-sub" style="margin:0">還沒有資料：同一題隔一天以上再考過，才會開始統計。</p>';
    const g = (rt && rt.guesses) || { week: 0, week_ok: 0 };
    const subjects = est ? est.subjects : ((pp && pp.subjects) || []).map(x => ({ id: x.id, name: x.name, score: null }));
    const low = !est;
    const bars = subjects.map(s => {
      const line = s.id === 'english' ? 50 : 60;
      const sc = low || s.score === null ? null : s.score;
      const split = !low && s.count ? `<small class="sb-split">最近 ${s.count} 次模擬${s.count > 1 ? `・最新一次占 ${(s.history[0] || {}).weight}%` : ''}</small>` : (!low ? '<small class="sb-split">還沒考過模擬</small>' : '');
      return `<div class="sbar"><span>${esc(SUBJ[s.id] || s.name)}${split}</span><div class="track"><i style="--p:${(sc || 0) / 100}"></i><em style="left:${line}%"></em></div><b class="num">${sc === null ? '—' : sc}</b></div>`;
    }).join('');
    const wk = (d && d.steps || []).find(x => x.id === 'mock');
    const groups = { must_win: '高頻重點', should_win: '常考', can_skip: '冷考' };
    const chapHtml = Object.keys(groups).map(t => {
      const items = ch.items.filter(x => x.tier === t);
      return `<div><div class="v2-label" style="margin:6px 0 8px">${groups[t]}・${items.filter(x => x.status === 'done').length}/${items.length} 章讀完</div><div class="chap-grid">${items.map(x => `<div><i class="${x.status}" aria-label="${x.status === 'done' ? '已讀完' : x.status === 'doing' ? '進行中' : '未開始'}"></i><span style="flex:1">${esc(x.title)}</span><small class="v2-sub">${x.sections_done}/${x.sections} 節</small></div>`).join('')}</div></div>`;
    }).join('');
    const mocks = (mh.history || []).slice(0, 5);
    root.innerHTML = `<div class="v2-wrap">
      <div class="v2-head"><div><p class="v2-sub">依你的作答推估，非保證</p><h1 class="v2-h1">我的進度</h1></div><button type="button" class="v2-btn small" id="toDiag">詳細診斷報表</button></div>
      <div class="v2-grid">
        <section class="g-card" style="display:flex;flex-direction:column;gap:16px"><div class="v2x-row" style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px"><h2 class="v2-h2">四科預估分數</h2><span class="v2-sub">黑線＝官方門檻（英語 50；其餘看四科平均 60）</span></div>${bars}
          ${low ? `<p class="v2-sub">預估分數只看模擬考：考完一次模擬考就會出現數字（越近的一次比重越大）。</p>` : `<p class="v2-sub">四科平均 <b class="num">${est.mean !== null ? est.mean : '—'}</b>・計算方式：${esc(est.basis)}・${esc(d.official_rule)}</p>`}</section>
        <section class="g-card o-card" style="display:flex;flex-direction:column;gap:10px"><span class="v2-label">預估通過機率</span><div style="font-size:54px;font-weight:800;line-height:1" class="num">${low || est.pass_probability === null ? '—' : Math.round(est.pass_probability * 100) + '%'}</div>
          ${low ? '<p style="margin:0;line-height:1.6">還沒考過模擬考，先不估算。</p>' : `<p style="margin:0;line-height:1.6">${est.pass_probability === null ? `四科都考過模擬考才算通過機率（還差 ${esc(est.missing.map(x => SUBJ[x] || x).join('、'))}）。` : '依你最近幾次模擬考（越近比重越大），照官方及格規則抽樣 4000 次算出。'}這是參考值，不是保證，也沒有計入考場壓力。</p>`}</section>
      </div>
      <section class="g-card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px"><h2 class="v2-h2">章節地圖</h2><span class="v2-sub">共 ${ch.sections_total || 0} 節，已讀完 ${ch.sections_done || 0} 節；依「高頻重點 → 常考 → 冷考」帶你一節一節讀</span></div>${chapHtml}</section>
      <section class="g-card" style="display:flex;flex-direction:column;gap:10px" aria-labelledby="btT"><h2 class="v2-h2" id="btT">預估準不準？（用你的模擬考對照）</h2>
        ${bt && bt.n >= 3 ? `<p style="margin:0;font-size:16px;line-height:1.7">過去 ${bt.n} 筆對照：用前面幾次模擬考算出的預估，和下一次實際分數平均差 <b class="num">${bt.mae}</b> 分，${bt.bias > 1 ? `預估通常<b>偏高</b> ${bt.bias} 分` : bt.bias < -1 ? `預估通常<b>偏低</b> ${Math.abs(bt.bias)} 分` : '沒有明顯偏高或偏低'}。九成落在 <b class="num">±${bt.range90}</b> 分以內，看預估分數時請把這個範圍算進去。</p>
          <div class="bt-list">${bt.pairs.slice(-6).reverse().map(p => `<div class="switch-row"><span>${esc(String(p.at).slice(5, 10).replace('-', '/'))}・${esc(SUBJ[p.subject] || p.subject)}</span><b class="num">預估 ${p.predicted}・實際 ${p.actual}（${p.diff > 0 ? '+' : ''}${p.diff}）</b></div>`).join('')}</div>`
          : `<p class="v2-sub" style="margin:0">${bt && bt.n ? `目前只有 ${bt.n} 筆對照，` : ''}同一科再多考幾次模擬考（至少 3 筆「前面幾次算出的預估 vs 下一次實際分數」），就能算出預估和實際差多少、誤差範圍多大。</p>`}
        <p class="v2-sub" style="margin:0">${esc((bt && bt.note) || '')}</p></section>
      <section class="g-card" style="display:flex;flex-direction:column;gap:10px" aria-labelledby="retT"><div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px"><h2 class="v2-h2" id="retT">隔天還記得多少</h2><span class="v2-sub">${esc((rt && rt.note) || '同一題隔一天以上再考的答對率')}</span></div>${retHtml}
        <p class="v2-sub" style="margin:0">本週標了「猜的」${g.week} 題${g.week ? `，其中猜中 ${g.week_ok} 題（都已排回複習）` : ''}。</p></section>
      <section class="g-card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px"><h2 class="v2-h2">讀書時間與每週模擬考</h2><span class="v2-sub">${wk ? esc(wk.desc) : '每週一排一場'}</span></div>
        <div class="switch-row"><span>每天可讀時間<br><small class="v2-sub">一節約 20 分鐘；${(d && d.settings && d.settings.daily_minutes) ? `每天 ${d.settings.daily_minutes} 分鐘，大約讀 ${Math.max(1, Math.floor(d.settings.daily_minutes / 20))} 節` : '還沒設定，照考前天數自動排'}</small></span><div class="seg" role="group" aria-label="每天可讀時間">${[30, 45, 60, 90, 120, 180].map(m => `<button type="button" data-dm="${m}" class="${d && d.settings && d.settings.daily_minutes === m ? 'on' : ''}" aria-pressed="${!!(d && d.settings && d.settings.daily_minutes === m)}">${m >= 60 ? m / 60 + ' 小時' : m + ' 分'}</button>`).join('')}</div></div>
        <div class="switch-row"><span>考法<br><small class="v2-sub">${mockMode === 'split' ? '週一實務、週二法規、週三觀光資源、週四英語；哪天沒考就順延' : '週一一次考完四科（約 4 小時 20 分），這週內考完都算'}</small></span><div class="seg" role="group" aria-label="每週模擬考的考法"><button type="button" data-mm="split" class="${mockMode === 'split' ? 'on' : ''}" aria-pressed="${mockMode === 'split'}">分四天考</button><button type="button" data-mm="once" class="${mockMode === 'once' ? 'on' : ''}" aria-pressed="${mockMode === 'once'}">一次考完</button></div></div>
        ${mocks.length ? mocks.map(m => `<div class="switch-row"><span>${esc((m.at || '').slice(0, 10))}・${esc((m.subjects || Object.keys(m.by_subject || {})).map(x => SUBJ[x] || x).join('、'))}</span><b class="num">${esc(String(m.total !== undefined ? m.total : ''))}</b></div>`).join('') : `<p class="v2-sub">還沒做過模擬考。${mockMode === 'split' ? '今日路徑每天排一科，四天考完。' : '每週一今日路徑會排一場，這週內考完都算。'}</p>`}</section>
    </div>`;
    // 12-10 手機版：右上角放「設定」（底部列不再有齒輪），次要的統計收起來
    if (V2.isPhone && V2.isPhone()) {
      const hd = root.querySelector('.v2-head');
      if (hd) { const gb = document.createElement('button'); gb.type = 'button'; gb.className = 'm-icon-btn'; gb.id = 'mSet'; gb.setAttribute('aria-label', '設定'); gb.innerHTML = I.gear; gb.onclick = () => T.goto('settings19'); hd.appendChild(gb); }
      V2.mFold(root, ['章節地圖', '預估準不準', '隔天還記得多少']);
    }
    root.querySelector('#toDiag').onclick = () => T.goto('diagnose');
    root.querySelectorAll('[data-dm]').forEach(b => { b.onclick = async () => { try { await api('POST', '/api/path/settings', { daily_minutes: Number(b.dataset.dm) }); T.toast('已改成每天 ' + b.textContent + '，今日路徑會照這個排'); } catch (e) { T.toast(e.message, 'err'); } renderProgress(root); }; });
    root.querySelectorAll('[data-mm]').forEach(b => { b.onclick = async () => { if (b.classList.contains('on')) return; try { await api('POST', '/api/path/settings', { mock_mode: b.dataset.mm }); T.toast(b.dataset.mm === 'split' ? '改成分四天考' : '改成一次考完'); vtSwap(() => renderProgress(root)); } catch (e) { T.toast(e.message, 'err'); } }; });
  }

  Object.assign(V2, { renderLibrary, renderProgress });
})();
