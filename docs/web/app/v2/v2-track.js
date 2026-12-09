/* v2-track.js — 外語考科（英語／日語）
 * 1. TLETrack.choose()：存下考科，桌面版自動重開程式（題庫在啟動時載入，換科要重開）。
 * 2. 日語題的「下線部」：題本以〔…〕標記的字，畫面上改成底線顯示（只改顯示，不改題目資料）。
 * 語言名稱一律用 \u 跳脫寫，伺服器替換介面文字時才不會被一起換掉。 */
(function () {
  'use strict';
  const NAME = { english: '\u82f1\u8a9e', japanese: '\u65e5\u8a9e' };
  const cur = () => (window.TLE_TRACK === 'japanese' ? 'japanese' : 'english');
  async function choose(lang, note, before) {
    if (!NAME[lang]) return;
    const say = (t) => { if (note) note.textContent = t; };
    if (lang === cur()) { say('目前就是' + NAME[lang] + '。'); return; }
    let r = null;
    try {
      const res = await fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ track: lang }) });
      r = await res.json();
    } catch (e) { r = null; }
    if (!r || !r.ok) { say('沒有存成功：' + ((r && r.error) || '請稍後再試')); return; }
    if (before) { try { await before(); } catch (e) { /* 略 */ } }
    if (window.tleWin && typeof window.tleWin.relaunch === 'function') {
      say('已改成' + NAME[lang] + '，程式馬上重新開啟…');
      setTimeout(() => window.tleWin.relaunch(), 1200);
    } else {
      say('已改成' + NAME[lang] + '。請把程式關掉再打開，就會換成' + NAME[lang] + '題庫。');
    }
  }
  window.TLETrack = { cur, choose, NAME };

  if (cur() !== 'japanese') return;
  // 〔…〕→ 底線
  const css = document.createElement('style');
  css.textContent = '.ja-ul{text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px}';
  document.head.appendChild(css);
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE)$/;
  function fix(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.nodeValue.indexOf('〔') >= 0 && n.parentNode && !SKIP.test(n.parentNode.nodeName) && !n.parentNode.isContentEditable) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP });
    const list = []; let n; while ((n = w.nextNode())) list.push(n);
    for (const t of list) {
      const parts = t.nodeValue.split(/〔([^〔〕]*)〕/);
      if (parts.length < 2) continue;
      const frag = document.createDocumentFragment();
      parts.forEach((p, i) => { if (i % 2) { const u = document.createElement('span'); u.className = 'ja-ul'; u.textContent = p; frag.appendChild(u); } else if (p) frag.appendChild(document.createTextNode(p)); });
      t.parentNode.replaceChild(frag, t);
    }
  }
  let queued = false;
  const run = () => { queued = false; if (document.body) fix(document.body); };
  const mo = new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(run); } });
  const start = () => { run(); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
