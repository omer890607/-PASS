/*
 * v2-result.js — 領隊考試通 v2 介面：模擬考成績（新版）
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const SUBJ = V2.SUBJ;
  const T = V2.T;
  const api = (...a) => V2.api(...a);
  const esc = V2.esc;
  const launchNext = (...a) => V2.launchNext(...a);

  /* ================= 模擬考成績（新版） ================= */
  function renderMockResult(root, r) {
    if (!r || !r.by_subject) { root.innerHTML = ''; return T.goto('dashboard'); }
    const op = r.official_pass || {};
    const taken = Object.keys(r.by_subject);
    const four = taken.length >= 4;
    const status = op.status === 'pass' ? '依官方規則：及格' : op.status === 'fail' ? '依官方規則：未及格' : `這場考了 ${taken.map(k => SUBJ[k] || k).join('、')}：下面是這場的分數（官方及不及格要四科一起看）`;
    const avg = op.metrics && Number.isFinite(op.metrics.average) ? op.metrics.average : null;
    const en = op.metrics && Number.isFinite(op.metrics.english) ? op.metrics.english : null;
    const subjRows = Object.entries(r.by_subject).map(([k, v]) => {
      const line = k === 'english' ? 50 : 60;
      return `<div class="sbar"><span>${esc(SUBJ[k] || k)}</span><div class="track"><i style="--p:${(Math.max(0, Math.min(100, v))) / 100}"></i><em style="left:${line}%"></em></div><b class="num">${v}</b></div>`;
    }).join('');
    const reasons = (op.reasons || []).map(x => `<li>${esc(x)}</li>`).join('');
    const weak = (r.weak_top5 || []).map(w => `<button type="button" class="weak-chip" data-kp="${esc(w.kpId)}" data-zoom><b>${esc(w.title)}</b><span>錯 ${w.wrong_times} 次・打開這一章</span></button>`).join('');
    const wrong = r.wrong || [];
    root.innerHTML = `<div class="v2-wrap">
      <div class="v2-head"><div><p class="v2-sub">階段模擬・${esc(new Date().toLocaleDateString('zh-TW'))}</p><h1 class="v2-h1">這場模擬的成績</h1></div></div>
      <div class="v2-grid">
        <section class="g-card o-card" style="display:flex;flex-direction:column;gap:14px">
          <span class="v2-label">${esc(status)}</span>
          <div style="display:flex;flex-wrap:wrap;gap:28px;align-items:flex-end">
            ${four ? `<div><div style="font-size:56px;font-weight:800;line-height:1" class="num">${avg !== null ? avg : '—'}</div><div class="v2-sub">四科平均（門檻 60）</div></div>
            <div><div style="font-size:40px;font-weight:800;line-height:1" class="num">${en !== null ? en : '—'}</div><div class="v2-sub">英語（門檻 50）</div></div>`
            : taken.map((k, i) => `<div><div style="font-size:${i ? 40 : 56}px;font-weight:800;line-height:1" class="num">${r.by_subject[k]}</div><div class="v2-sub">${esc(SUBJ[k] || k)}（${k === 'english' ? '英語門檻 50' : '四科平均門檻 60'}）</div></div>`).join('')}
          </div>
          ${reasons ? `<ul style="margin:0;padding-left:20px;line-height:1.8">${reasons}</ul>` : (op.status === 'pass' ? '<p style="margin:0">各項條件都達到了。考前維持這個水準，並留一點安全餘裕。</p>' : '')}
          ${r.seen_split && r.seen_split.unseen.n + r.seen_split.seen.n ? `<p style="margin:0;line-height:1.7">這場有 ${r.seen_split.unseen.n} 題是你沒看過的${r.seen_split.unseen.n ? `，答對 ${Math.round(r.seen_split.unseen.ok / r.seen_split.unseen.n * 100)}%` : ''}；${r.seen_split.seen.n} 題練過或考過${r.seen_split.seen.n ? `，答對 ${Math.round(r.seen_split.seen.ok / r.seen_split.seen.n * 100)}%` : ''}。考場上都是沒看過的題，「沒看過的」那個數字最接近真實實力。</p>` : ''}
          <p class="v2-sub" style="margin:0">${esc((op.rule && op.rule.rule_text) || '')}</p>
        </section>
        <section class="g-card" style="display:flex;flex-direction:column;gap:14px"><h2 class="v2-h2">各科分數</h2>${subjRows}<p class="v2-sub" style="margin:0">黑線＝門檻（英語 50；其餘看四科平均 60）</p></section>
      </div>
      ${weak ? `<section class="g-card" style="display:flex;flex-direction:column;gap:12px"><h2 class="v2-h2">這場最弱的考點</h2><div class="weak-list">${weak}</div></section>` : ''}
      <section class="g-card" style="display:flex;flex-direction:column;gap:10px">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px"><h2 class="v2-h2">錯題檢討（${wrong.length} 題）</h2>${wrong.length ? '<button type="button" class="v2-btn small" id="redoWrong" data-zoom>把錯題重做一遍</button>' : ''}</div>
        ${wrong.length ? `<p class="v2-sub" style="margin:0">錯的題會放進錯題本，明天排進今日路徑的「錯題補救」。下面依考點分類，可以直接打開那一章加強。</p><div id="mwGroups" class="mw-groups"></div>` : ''}
        ${wrong.length ? wrong.map(w => `<details class="fold mw" data-qid="${esc(w.questionId)}" data-your="${esc(w.your || '')}" data-acc="${esc((w.accepted_answers || []).join(''))}"><summary><span style="flex:1">${esc(w.stem)}</span><span class="v2-sub" style="margin-left:12px;white-space:nowrap">你選 ${esc(w.your || '未答')}・正確 ${esc(w.correct)}</span></summary><div class="mw-body"><p class="v2-sub">載入中…</p></div></details>`).join('') : '<p class="v2-sub">全對！</p>'}
      </section>
      <section class="g-card tight"><div class="q-foot"><span class="kbd">錯的題已照原本的規則記錄；接下來回到今日路徑</span><button type="button" class="v2-btn go" id="mrGo">繼續</button></div></section>
    </div>`;
    root.querySelectorAll('.weak-chip').forEach(b => { b.onclick = () => T.goto('v2-chapter', b.dataset.kp); });
    const redo = root.querySelector('#redoWrong');
    if (redo) redo.onclick = () => T.goto('v2-run', { step: 'mockfix', ids: wrong.slice(0, 80).map(w => w.questionId), title: '模擬錯題重做' });
    root.querySelector('#mrGo').onclick = launchNext;
    // 11-26 錯題依科目、考點分類（哪一大塊錯最多），可直接打開那一章加強
    const grp = root.querySelector('#mwGroups');
    if (grp) api('GET', '/api/path/chapters').then(ch => {
      const byKp = {}; (ch.items || []).forEach(k => { byKp[k.id] = k; });
      const g = {};
      wrong.forEach(w => { const kid = (w.kp || [])[0] || (w.past ? 'past-' + (w.year || '') : ''); const key = (w.subject || '') + '|' + kid; (g[key] = g[key] || { subject: w.subject, kp: kid, year: w.year, past: w.past, n: 0 }).n++; });
      const rows = Object.values(g).sort((a, b) => b.n - a.n);
      grp.innerHTML = rows.map(x => { const k = byKp[x.kp]; const first = k && (k.modules || []).find(m => m.status !== 'done') || (k && (k.modules || [])[0]);
        return `<div class="mw-g"><span class="mw-n num">${x.n}</span><span class="mw-t"><b>${esc(k ? k.title : (x.past ? `${x.year || ''} 年歷屆真題（沒有分章）` : (x.kp || '其他')))}</b><small>${esc(SUBJ[x.subject] || '')}</small></span>${first ? `<button type="button" class="v2-btn small" data-sec="${esc(first.id)}">加強這一章</button>` : ''}</div>`; }).join('');
      grp.querySelectorAll('[data-sec]').forEach(b => { b.onclick = () => T.goto('v2-chapter', { id: b.dataset.sec, read: true }); });
    }).catch(() => { grp.remove(); });
    root.querySelectorAll('details.mw').forEach(d => d.addEventListener('toggle', async () => {
      if (!d.open || d.dataset.loaded) return; d.dataset.loaded = '1';
      const body = d.querySelector('.mw-body');
      try {
        const q = await api('GET', '/api/questions/' + encodeURIComponent(d.dataset.qid));
        const t = await api('GET', '/api/teaching/' + encodeURIComponent(d.dataset.qid)).catch(() => null);
        const it = t && t.found ? t.item : null;
        body.innerHTML = `<div class="opts" style="margin-bottom:14px">${['A', 'B', 'C', 'D'].filter(k => q.options && q.options[k] !== undefined).map(k => `<div class="opt2 ${d.dataset.acc.includes(k) ? 'right' : (d.dataset.your === k ? 'wrong' : 'dim')}"><span class="k">${k}</span><span class="tx">${esc(q.options[k])}</span><span class="tg">${d.dataset.acc.includes(k) ? '正確答案' : (d.dataset.your === k ? '你的選擇' : '')}</span></div>`).join('')}</div>`
          + (it ? `<div class="teach">${it.point ? `<div class="v2x-row"><b>考點</b><span><b>${esc(it.point)}</b></span></div>` : ''}${(it.steps || []).length ? `<div class="v2x-row"><b>解題步驟</b><ol>${it.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}${it.contrast ? `<div class="v2x-row"><b>易混辨析</b><span>${esc(it.contrast)}</span></div>` : ''}${it.memo ? `<div class="v2x-row"><b>記憶法</b><span><span class="memo-chip">${esc(it.memo)}</span></span></div>` : ''}</div>` : (q.explanation ? `<p>${esc(q.explanation)}</p>` : ''));
      } catch (e) { body.innerHTML = '<p class="v2-sub">這題的內容載入失敗。</p>'; }
    }));
  }

  Object.assign(V2, { renderMockResult });
})();
