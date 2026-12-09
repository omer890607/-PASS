/*
 * v2-topics.js — 領隊考試通：專題講義（11-27）
 * 依近五年（111–115）考題逐題標主題（考點地圖），每個主題一頁：出題數據、重點（開始前必讀）、手寫表（如航權）、考過的每一題。
 * 題目、官方答案、考點速懂都由伺服器即時從題庫取；頁面裡的「自己作答」只在畫面上對答案，不寫作答紀錄、不影響排程與分數。
 * 入口：講義庫「高頻專題」切換、讀講義那一關上方的提示卡（看完可回到原本那一關）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const T = V2.T;
  const api = (...a) => V2.api(...a);
  const esc = V2.esc;
  const SUB = { practice: '領隊實務', law: '領隊法規', resources: '觀光資源', english: '英語' };
  const PTS = { practice: 2, law: 2, resources: 2, english: 1.25 };
  const ORDER = ['law', 'practice', 'resources', 'english'];
  const YEARS = ['108', '109', '110', '111', '112', '113', '114', '115'];
  let tSubj = 'all';

  const yearStrip = (t, big) => `<span class="tp-years${big ? ' big' : ''}" aria-label="各年題數">${YEARS.map(y => {
    const n = (t.years || {})[y] || 0; const old = Number(y) < 111;
    return `<span class="tp-y${n ? ' on' : ''}${old ? ' old' : ''}" title="${y} 年 ${n} 題"><b class="num">${n || ''}</b><small class="num">${y}</small></span>`;
  }).join('')}</span>`;

  /* ---------- 專題列表（講義庫的「高頻專題」） ---------- */
  async function renderTopicList(root, toBook) {
    root.innerHTML = `<div class="v2-skel" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    let d;
    try { d = await api('GET', '/api/topics'); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">載入失敗：${esc(e.message)}</div></div>`; return; }
    const tabs = [['all', '全部']].concat(ORDER.map(k => [k, SUB[k].replace('領隊', '')]));
    const groups = ORDER.filter(s => tSubj === 'all' || tSubj === s).map(s => {
      const ts = d.topics.filter(t => t.subject === s).sort((a, b) => b.avg - a.avg);
      const rows = ts.map((t, i) => `<li><button type="button" class="tp-row" data-tp="${esc(t.id)}" aria-label="${esc(t.name)}，近五年 ${t.n5} 題，平均每年約 ${t.avg} 分${t.read_at ? '，讀過了' : ''}">
          <span class="tp-rank num">${i + 1}</span>
          <span class="tp-main"><b>${esc(t.name)}${t.read_at ? ' <span class="tp-ok">讀過</span>' : ''}</b><small>近五年 ${t.n5} 題・平均每年約 ${t.avg} 分${t.repeat ? `・${t.repeat} 題是重考` : ''}${t.lecture ? '・附完整表' : ''}</small></span>
          ${yearStrip(t)}</button></li>`).join('');
      return `<section class="g-card tp-group" aria-label="${esc(SUB[s])}"><div class="mr-sh"><h2 class="v2-h2">${esc(SUB[s])}</h2><span class="v2-sub">${ts.length} 個主題，依平均每年分數排序</span></div><ol class="tp-list">${rows}</ol></section>`;
    }).join('');
    const read = d.topics.filter(t => t.read_at).length;
    root.innerHTML = `<div class="v2-wrap">
      <div class="pp-head"><div><p class="v2-sub">依近五年（111–115）考題算出每個主題平均每年占幾分，由高到低排。點進去是那個主題的整篇講義和考過的每一題。</p><h1 class="v2-h1">講義庫</h1></div>
        <div class="pp-tally"><div><b>${read}<small>/${d.topics.length}</small></b><span>個專題讀過</span></div></div></div>
      <div class="seg" role="group" aria-label="講義庫檢視" style="align-self:flex-start"><button type="button" data-lm="book" aria-pressed="false">集章冊</button><button type="button" data-lm="topics" aria-pressed="true" class="on">高頻專題</button></div>
      <div class="seg" role="group" aria-label="科目" style="align-self:flex-start">${tabs.map(([k, l]) => `<button type="button" data-s="${k}" aria-pressed="${tSubj === k}" class="${tSubj === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${groups}
      <p class="disclaim">${esc(d.note || '')} 年份格子：數字是那一年考了幾題；108–110 年顏色較淡，只當輔助。</p>
    </div>`;
    root.querySelector('[data-lm="book"]').onclick = () => toBook();
    root.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { tSubj = b.dataset.s; renderTopicList(root, toBook); }; });
    root.querySelectorAll('[data-tp]').forEach(b => { b.onclick = () => T.goto('v2-topic', { id: b.dataset.tp, back: { view: 'v2-library', label: '回講義庫' } }); });
  }

  /* ---------- 一個專題 ---------- */
  function mustHtml(t) {
    if (!t.must.length) return '';
    const voc = t.must.filter(x => x.term), txt = t.must.filter(x => !x.term);
    return `<section class="g-card read" aria-labelledby="tpMust"><div class="mr-sh"><h2 class="v2-h2" id="tpMust">重點</h2><span class="v2-sub">取自開始前必讀・${t.must.length} ${voc.length ? '項' : '條'}</span></div>
      ${txt.length ? `<ol class="mr-list">${txt.map((it, i) => `<li class="mr-it"><span class="mr-no num">${i + 1}</span><div><p class="mr-tx">${esc(it.text)}</p>
        ${it.ex ? `<div class="mr-ex"><b>算算看</b>${esc(it.ex)}</div>` : ''}${it.changed ? `<div class="mr-ch"><b>規定已修正</b>${esc(it.changed)}</div>` : ''}${it.note ? `<div class="mr-nt">${esc(it.note)}</div>` : ''}</div></li>`).join('')}</ol>` : ''}
      ${voc.length ? `<ol class="mr-list voc">${voc.map(it => `<li class="mr-voc"><span class="mr-term" lang="en">${esc(it.term)}</span><span class="mr-mean">${esc(it.mean || '')}</span><span></span></li>`).join('')}</ol>` : ''}
    </section>`;
  }
  function lectureHtml(L) {
    if (!L) return '';
    return `<section class="g-card read" aria-labelledby="tpLec"><h2 class="v2-h2" id="tpLec">${esc(L.title)}</h2><p class="v2-sub" style="margin:6px 0 4px">${esc(L.intro || '')}</p>
      ${(L.tables || []).map((tb, ti) => `<figure class="tp-tblw"><figcaption class="tp-cap">${esc(tb.caption || '')}</figcaption><div class="tp-scroll" tabindex="0" role="region" aria-label="${esc(tb.caption || '表格')}"><table class="tp-tbl tp-c${(tb.cols || []).length}"><thead><tr>${(tb.cols || []).map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${(tb.rows || []).map(r => `<tr>${r.map((c, ci) => ci === 0 ? `<th scope="row">${esc(c)}</th>` : `<td data-label="${esc((tb.cols || [])[ci] || '')}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></figure>`).join('')}
      ${(L.rows || []).length ? `<ol class="mr-list">${(L.rows || []).map((r, i) => `<li class="mr-it"><span class="mr-no num">${i + 1}</span><div><p class="mr-tx"><b>${esc(r.name)}</b>${r.nick ? `　${esc(r.nick)}` : ''}</p>
        <p class="mr-tx" style="font-weight:400">${esc(r.desc)}</p><div class="mr-ex"><b>例</b>${esc(r.ex)}</div>
        <div class="mr-ys"><span class="mr-yr">${esc(r.exk)}</span>${r.got ? `<span class="mr-yr tp-got">${esc(r.got)}</span>` : '<span class="mr-yr">到 115 年未當過正解</span>'}</div></div></li>`).join('')}</ol>` : ''}
      ${(L.notes || []).map(n => `<div class="mr-nt">${esc(n)}</div>`).join('')}
      <details class="fold"><summary>依據（${(L.basis || []).length}）</summary><div>${(L.basis || []).map(b => b.url ? `<p><a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.label)}</a></p>` : `<p>${esc(b.label)}</p>`).join('')}</div></details>
    </section>`;
  }
  function qHtml(q, i) {
    const label = `${q.year} 年${q.subject_name ? '・' + esc(q.subject_name) : ''}・第 ${q.no} 題`;
    return `<article class="tp-q" id="tpq-${esc(q.id)}"><div class="v2-label">${i + 1}．${label}</div>
      ${q.passage ? `<details class="fold"><summary>看文章（閱讀題）</summary><div>${q.passage.split(/\n\s*\n/).map(p => `<p lang="en">${esc(p)}</p>`).join('')}</div></details>` : ''}
      <p class="tp-stem">${esc(q.stem)}</p>
      <div class="tp-opts">${Object.keys(q.options || {}).map(k => `<button type="button" data-q="${esc(q.id)}" data-o="${k}">（${k}）${esc(q.options[k])}</button>`).join('')}</div>
      <div class="tp-why" hidden></div></article>`;
  }
  async function renderTopic(root, param) {
    const id = param && typeof param === 'object' ? param.id : param;
    if (!id) return T.goto('v2-library'); // 直接打開沒帶專題代號：回講義庫，不打 404
    const back = (param && param.back) || { view: 'v2-library', label: '回講義庫' };
    root.innerHTML = `<div class="v2-skel narrow" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    let d;
    try { d = await api('GET', '/api/topics/' + encodeURIComponent(id)); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">載入失敗：${esc(e.message)}</div></div>`; return; }
    if (!d || !d.found) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">找不到這個專題。</div></div>`; return; }
    const t = d.topic;
    const per = PTS[t.subject] || 2;
    let shown = 12, done = {}, ok = 0;
    root.innerHTML = `<div class="v2-wrap narrow">
      <div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">專題講義・${esc(SUB[t.subject] || '')}</div><b style="font-size:18px">${esc(t.name)}</b></div>
        <button type="button" class="x-btn" id="tpBack" aria-label="${esc(back.label || '返回')}">${V2.I && V2.I.x ? V2.I.x : '×'}</button></div></div>
      <section class="g-card o-card mr-hero">
        <div><span class="v2-label">近五年（111–115）</span><div class="mr-big num">${t.n5} 題</div>
          <p>平均每年約 <b class="num">${t.avg}</b> 分（每題 ${per} 分）・${t.yrs} 個年份有考${t.repeat ? `・其中 ${t.repeat} 題考的是別年也考過的同一個知識點` : ''}${t.n3 ? `。更早的 108–110 年也考過 ${t.n3} 題。` : '。'}</p></div>
        <div class="mr-how"><b>每年考幾題</b>${yearStrip(t, true)}<p>先讀「重點」，再把下面考過的題目自己做一遍；這裡作答不會記分、不影響複習排程。</p></div>
      </section>
      ${lectureHtml(t.lecture)}
      ${mustHtml(t)}
      <section class="g-card read" aria-labelledby="tpQs"><div class="mr-sh"><h2 class="v2-h2" id="tpQs">考過的題目</h2><span class="v2-sub" id="tpScore">共 ${t.items.length} 題，新的年份在前</span></div>
        <div id="tpList"></div><div class="q-foot" id="tpMoreWrap"><span></span><button type="button" class="v2-btn" id="tpMore">再顯示 12 題</button></div></section>
      <section class="g-card tight"><div class="q-foot"><button type="button" class="v2-btn" id="tpBack2">${esc(back.label || '返回')}</button>
        <button type="button" class="v2-btn ${t.read_at ? '' : 'go'}" id="tpRead" aria-pressed="${t.read_at ? 'true' : 'false'}">${t.read_at ? '標回沒讀過' : '這個專題讀完了'}</button></div></section>
      <p class="disclaim">${esc(d.note || '')}</p>
    </div>`;
    const list = root.querySelector('#tpList');
    function paintList() {
      list.innerHTML = t.items.slice(0, shown).map(qHtml).join('');
      Object.keys(done).forEach(qid => reveal(qid, done[qid]));
      const m = root.querySelector('#tpMoreWrap'); m.hidden = shown >= t.items.length;
    }
    function reveal(qid, pick) {
      const q = t.items.find(x => x.id === qid); const box = list.querySelector('#tpq-' + CSS.escape(qid)); if (!q || !box) return;
      const good = (q.accept || [q.answer]).includes(pick);
      box.querySelectorAll('[data-o]').forEach(b => { b.disabled = true; if ((q.accept || [q.answer]).includes(b.dataset.o)) b.classList.add('ok'); else if (b.dataset.o === pick) b.classList.add('bad'); });
      const w = box.querySelector('.tp-why'); w.hidden = false;
      w.innerHTML = `<p><b>${good ? '答對了。' : '答錯了。'}</b>官方答案：${esc((q.accept && q.accept.length > 1) ? q.accept.join('、') + '（官方給分）' : q.answer)}</p>
        ${q.point ? `<p><b>考點</b>　${esc(q.point)}</p>` : ''}${(q.steps || []).length ? `<ol>${q.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
        ${q.contrast ? `<p><b>易混</b>　${esc(q.contrast)}</p>` : ''}${q.currency ? `<div class="mr-ch"><b>${q.currency.status === 'changed' ? '現行法規已不同' : '法規有修正'}</b>${esc(q.currency.now || '')}</div>` : ''}`;
    }
    list.addEventListener('click', e => {
      const b = e.target.closest('[data-o]'); if (!b || b.disabled) return;
      const qid = b.dataset.q; if (done[qid]) return;
      done[qid] = b.dataset.o; const q = t.items.find(x => x.id === qid);
      if ((q.accept || [q.answer]).includes(b.dataset.o)) ok++;
      reveal(qid, b.dataset.o);
      root.querySelector('#tpScore').textContent = `共 ${t.items.length} 題・已做 ${Object.keys(done).length} 題、答對 ${ok} 題（不記分）`;
    });
    root.querySelector('#tpMore').onclick = () => { shown += 12; paintList(); };
    const goBack = () => (typeof back.close === 'function' ? back.close() : T.goto(back.view, back.param));
    root.querySelector('#tpBack').onclick = goBack; root.querySelector('#tpBack2').onclick = goBack;
    root.querySelector('#tpRead').onclick = async () => {
      const on = root.querySelector('#tpRead').getAttribute('aria-pressed') !== 'true';
      try { await api('POST', '/api/topics/mark', { id: t.id, read: on }); if (on) T.toast('記下來了'); const y = window.scrollY; await renderTopic(root, param); window.scrollTo({ top: y, behavior: 'instant' }); }
      catch (e) { T.toast(e.message, 'err'); }
    };
    paintList();
  }

  /* ---------- 讀講義那一關上方的提示卡 ---------- */
  async function topicHint(host, qids, missed, back) {
    if (!host || !qids || !qids.length) return;
    let d; try { d = await api('GET', '/api/topics/of/' + encodeURIComponent(qids.join(','))); } catch (e) { return; }
    // 同樣題數時：試答沒猜中的優先，再依這一節的題目順序（節名取自前面的題目），最後才看分數
    const miss = t => (t.qids_here || []).some(q => (missed || []).includes(q)) ? 1 : 0;
    const first = t => Math.min(...(t.qids_here || []).map(q => { const i = qids.indexOf(q); return i < 0 ? 99 : i; }), 99);
    const ts = (d && d.topics || []).filter(t => t.n5 >= 3).sort((a, b) => b.qids_here.length - a.qids_here.length || miss(b) - miss(a) || first(a) - first(b) || b.avg - a.avg).slice(0, 2);
    if (!ts.length || !document.body.contains(host)) return;
    const hot = ts.some(t => t.qids_here.some(q => missed.includes(q)));
    host.innerHTML = `<section class="g-card tight tp-hint${hot ? ' hot' : ''}" aria-label="相關專題"><div>
      <span class="v2-label">${hot ? '剛才試答沒猜中的題，屬於這個專題' : '這一節的題目屬於專題'}</span>
      ${ts.map(t => `<p><b>${esc(t.name)}</b>　近五年 ${t.n5} 題・平均每年約 ${t.avg} 分</p>`).join('')}</div>
      <span class="tp-hint-acts">${ts.map(t => `<button type="button" class="v2-btn" data-tph="${esc(t.id)}">看整篇：${esc(shortName(t.name))}</button>`).join('')}</span></section>`;
    host.querySelectorAll('[data-tph]').forEach(b => { b.onclick = () => openTopicOverlay(b.dataset.tph); });
  }

  /* ---------- 蓋在畫面上的專題（讀講義、作答時用；關掉就回到原本的關卡或題目，不換頁） ---------- */
  function shortName(n) { const s = String(n).replace(/（[^）]*）/g, ''); return s.length > 12 ? s.split('：')[0] : s; }
  function openTopicOverlay(id) {
    const host = document.createElement('div');
    host.className = 'tp-overlay'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-label', '專題講義');
    host.innerHTML = '<div class="tp-ov-in"></div>';
    document.body.appendChild(host);
    const prev = document.activeElement;
    const onKey = e => { if (e.key === 'Escape') close(); };
    function close() { document.removeEventListener('keydown', onKey); host.remove(); if (prev && prev.focus) prev.focus({ preventScroll: true }); }
    document.addEventListener('keydown', onKey);
    renderTopic(host.querySelector('.tp-ov-in'), { id, back: { close, label: '關閉，回到原本的地方' } }).then(() => { const x = host.querySelector('#tpBack'); if (x) x.focus(); });
  }
  // 作答後的考點速懂下方：[data-tpq] 位置自動補「屬於哪個專題」
  const seen = new WeakSet();
  async function fillQuizLink(el) {
    seen.add(el);
    let d; try { d = await api('GET', '/api/topics/of/' + encodeURIComponent(el.dataset.tpq)); } catch (e) { return; }
    const t = (d && d.topics || []).filter(x => x.n5 >= 3)[0];
    if (!t || !document.body.contains(el)) return;
    el.innerHTML = `<div class="teach"><div class="v2x-row"><b>專題</b><span>屬於「${esc(t.name)}」：近五年 ${t.n5} 題・平均每年約 ${t.avg} 分　<button type="button" class="v2-btn tp-sm" data-tpo="${esc(t.id)}">看整篇</button></span></div></div>`;
    el.querySelector('[data-tpo]').onclick = () => openTopicOverlay(t.id);
  }
  new MutationObserver(() => { document.querySelectorAll('[data-tpq]').forEach(el => { if (!seen.has(el)) fillQuizLink(el); }); }).observe(document.documentElement, { childList: true, subtree: true });

  Object.assign(V2, { renderTopicList, renderTopic, topicHint, openTopicOverlay });
})();
