/*
 * teach.js — v1.9 教學層「考點速懂」卡
 * 資料：GET /api/teaching/:qid（data/teaching_v19.json，唯讀覆蓋層）。
 * 不讀寫任何作答紀錄、不改題幹／選項／正解／原解析；正解一律以題庫與官方答案為準，本卡只做教學拆解。
 * v1.9.1：法規時效提示（現行條文與出題當時不同時明確標示）；英語題關鍵字一鍵加入既有單詞本（走既有 /api/wordbook/add）。
 * 掛載點：答後 #reveal 內結果列之後；資料缺漏或請求失敗時靜默不顯示。
 */
'use strict';
(function () {
  const T = window.T;
  const esc = T.esc;
  async function load(qid) {
    try {
      const r = await T.api('GET', '/api/teaching/' + encodeURIComponent(qid));
      return r && r.found ? r.item : null;
    } catch (e) { return null; }
  }
  function basisHtml(list) {
    if (!Array.isArray(list) || !list.length) return '';
    return `<div class="teach-row"><span>依據</span><span class="teach-basis">${list.map(b =>
      b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.label)}</a>` : esc(b.label)).join('；')}</span></div>`;
  }
  function currencyHtml(cur) {
    if (!cur || !cur.now) return '';
    if (cur.status === 'changed') {
      return `<div class="teach-law changed" role="note"><b>現行法規已不同</b><span>${esc(cur.now)}</span><em>本題作答與計分仍依官方答案；準備 116 年考試請以現行條文為準。</em></div>`;
    }
    if (cur.status === 'note') return `<div class="teach-law note" role="note"><b>法規有修正</b><span>${esc(cur.now)}</span></div>`;
    return `<div class="teach-row"><span>現行條文</span><span>${esc(cur.now)}</span></div>`;
  }
  // 英語題：考點格式為「英文＝中文」時，取出英文關鍵字（僅單一單字，避免把片語送進單詞本）
  function keyWord(q, it) {
    if (!q || q.subject !== 'english' || !it.point) return null;
    const m = String(it.point).match(/^([A-Za-z][A-Za-z'-]{2,})\s*＝/);
    return m ? m[1].toLowerCase() : null;
  }
  function html(it, q) {
    const hasBasis = Array.isArray(it.basis) && it.basis.length > 0;
    const icon = (window.TLE_ICON && window.TLE_ICON.bulb) || '';
    const kw = keyWord(q, it);
    const cur = it.currency || null;
    const tag = cur && cur.status === 'changed' ? '<span class="teach-tag warn">現行法規已不同</span>'
      : `<span class="teach-tag ${hasBasis ? 'ok' : ''}">${hasBasis ? '附官方依據' : '解題推理・正解以官方答案為準'}</span>`;
    return `<section class="teach-card" aria-label="考點速懂">
      <div class="teach-head"><b>${icon}考點速懂</b>${tag}</div>
      <div class="teach-body">
        ${it.point ? `<div class="teach-row point"><span>考點</span><span>${esc(it.point)}</span></div>` : ''}
        ${Array.isArray(it.steps) && it.steps.length ? `<div class="teach-row"><span>解題思路</span><span><ol class="teach-steps">${it.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol></span></div>` : ''}
        ${it.contrast ? `<div class="teach-row"><span>易混辨析</span><span>${esc(it.contrast)}</span></div>` : ''}
        ${it.memo ? `<div class="teach-row"><span>記憶法</span><span><span class="teach-memo">${esc(it.memo)}</span></span></div>` : ''}
        ${cur && cur.status === 'ok' ? currencyHtml(cur) : ''}
        ${Array.isArray(it.extend) && it.extend.length ? `<div class="teach-row teach-ext"><span>延伸理解</span><span>${it.extend.map(x => `<p>${esc(x.text)}<small>來源：<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)}</a></small></p>`).join('')}</span></div>` : ''}
        ${basisHtml(it.basis)}
        <div class="teach-row"><span>要背的題</span><span><button class="btn ${it.memorize ? 'btn-primary' : 'btn-ghost'} btn-sm" data-teach-memo>${it.memorize ? '這題靠背，加入背誦卡' : '＋ 加入背誦卡'}</button></span></div>
        ${kw ? `<div class="teach-row"><span>單字</span><span><button class="btn btn-ghost btn-sm" data-teach-word="${esc(kw)}">＋ 把「${esc(kw)}」加入單詞本</button></span></div>` : ''}
      </div>
      ${cur && cur.status !== 'ok' ? currencyHtml(cur) : ''}
    </section>`;
  }
  async function mount(q) {
    if (!q || !q.id) return;
    const it = await load(q.id);
    if (!it) return;
    const reveal = document.querySelector('#reveal .reveal') || document.querySelector('.reveal');
    if (!reveal || reveal.querySelector('.teach-card')) return;
    const anchor = reveal.querySelector(':scope > .row.spread');
    const wrap = document.createElement('div');
    wrap.innerHTML = html(it, q);
    const card = wrap.firstElementChild;
    if (anchor) anchor.after(card); else reveal.prepend(card);
    const mb = card.querySelector('[data-teach-memo]');
    if (mb) mb.onclick = () => { if (window.TLE_memoAdd) window.TLE_memoAdd(mb, q.id); };
    const wb = card.querySelector('[data-teach-word]');
    if (wb) wb.onclick = async () => {
      wb.disabled = true;
      try {
        const r = await T.api('POST', '/api/wordbook/add', { word: wb.dataset.teachWord, questionId: q.id });
        wb.textContent = r && r.added_new === false ? '已在單詞本中' : '已加入單詞本';
      } catch (e) { wb.disabled = false; T.toast('加入單詞本失敗：' + e.message, 'err'); }
    };
  }
  window.Teach = { mount, html };
})();
