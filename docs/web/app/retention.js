/*
 * retention.js — v1.3 記憶留存實驗室（視圖 retention，導覽標籤「記憶留存」，純 SVG 曲線圖示）。
 * 定位：唯讀、純記憶體分析；僅發一次 GET /api/retention；不寫入本機儲存、不掛 DOM 觀察器、
 *       不註冊任何週期計時器、不呼叫寫入端點；圖表全為純 SVG；失敗時渲染誠實錯誤卡，不白畫面。
 * 資料：後端為 FSRS-6 模型即時留存、考試日投影、R=0.8 建議複習時機與官方題作答實證分桶。
 * 語氣：模型推估與排序參考；所有長期數字標註模型預測；不做結果承諾式措辭；全繁體中文。
 * 備註：本視圖沒有「現在」即時時鐘，不註冊週期計時器，也不包裝 __tleMockTeardown。
 */
'use strict';
(function () {
  const T = window.T;
  if (!T) return;
  const V = window.VIEWS = window.VIEWS || {};
  const esc = T.esc;

  // 導覽圖示：純 SVG 遺忘曲線（currentColor 跟隨導覽按鈕配色，非 emoji、非位圖）
  const ICON = '<svg class="rt-nav-icon" viewBox="0 0 16 16" aria-hidden="true">' +
    '<path d="M2.3 12.1 C4.7 12.1 4.7 4.7 8 4.7 C11.3 4.7 11.3 12.1 13.7 12.1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
    '<circle cx="8" cy="4.7" r="1.35" fill="currentColor"/>' +
    '<circle cx="2.3" cy="12.1" r="1.1" fill="currentColor"/>' +
    '<circle cx="13.7" cy="12.1" r="1.1" fill="currentColor"/>' +
    '</svg>';

  /* ---------------- 數字與分帶 helper ---------------- */
  function pct1(v) {
    if (v == null || Number.isNaN(Number(v))) return '—';
    return (Number(v) * 100).toFixed(1) + '%';
  }
  function num2(v) {
    if (v == null || Number.isNaN(Number(v))) return '—';
    return Number(v).toFixed(2);
  }
  function intOrDash(v) { return Number.isFinite(Number(v)) ? String(Math.round(Number(v))) : '—'; }
  const BAND_META = {
    solid: { label: '穩固 ≥0.9', cls: 'rt-b-solid' },
    fair: { label: '尚可 0.7–0.9', cls: 'rt-b-fair' },
    declining: { label: '下滑 0.5–0.7', cls: 'rt-b-decl' },
    critical: { label: '危險 <0.5', cls: 'rt-b-crit' }
  };
  function bandMeta(key) { return BAND_META[key] || { label: key || '無模型值', cls: 'rt-b-none' }; }
  function sectionTitle(title, hint) {
    return `<div class="section-title">${esc(title)}${hint ? ` <span class="hint">${esc(hint)}</span>` : ''}</div>`;
  }
  function chip(label, value, cls) {
    return `<div class="rt-chip ${cls || ''}"><span class="rt-chip-k">${esc(label)}</span><b class="rt-chip-v">${esc(value)}</b></div>`;
  }

  /* ================= ① 總覽：平均 R、健康分佈、排程/逾期 ================= */
  function overviewSection(d) {
    const o = d.overview || {};
    const bands = o.bands || {};
    const valid = Number(o.valid_cards) || 0;
    const bandRows = ['solid', 'fair', 'declining', 'critical'].map(k => {
      const meta = bandMeta(k);
      const count = Number(bands[k]) || 0;
      const share = valid ? count / valid * 100 : 0;
      return `<div class="rt-band ${meta.cls}">
        <div class="rt-band-head"><b>${esc(meta.label)}</b><span>${count} 張</span></div>
        <div class="rt-band-bar"><i style="width:${share.toFixed(1)}%"></i></div>
      </div>`;
    }).join('');
    return `<div class="card rt-card">
      ${sectionTitle('留存總覽', '模型即時 R＝經過時間 × 穩定性；僅供備考排序')}
      <div class="rt-overview-top">
        <div class="rt-overview-main">
          <div class="rt-hero-big">${pct1(o.avg_r_now)}</div>
          <div class="rt-hero-cap">有效卡平均模型留存（${valid} 張有模型值／共 ${intOrDash(o.total_cards)} 張）</div>
          <div class="rt-chip-row">
            ${chip('已排程', intOrDash(o.due_count) + ' 張')}
            ${chip('到期待複習', intOrDash(o.due_now_count) + ' 張', 'rt-chip-warn')}
            ${chip('逾期未複習', intOrDash(o.overdue_count) + ' 張', 'rt-chip-bad')}
            ${chip('模型缺值', intOrDash(o.model_unavailable) + ' 張', 'rt-chip-muted')}
          </div>
        </div>
        <div class="rt-band-grid">${bandRows}</div>
      </div>
    </div>`;
  }

  /* ================= ② 純 SVG 理論遺忘曲線（多條 S ＋ 0.9/0.8 閾值線） ================= */
  function curveSvg(d) {
    const tc = d.theoretical_curve || {};
    const reps = Array.isArray(tc.representatives) ? tc.representatives : [];
    const horizon = Number(tc.horizon_days) || 120;
    const W = 720, Hh = 360, pl = 48, pr = 18, pt = 22, pb = 40;
    const iw = W - pl - pr, ih = Hh - pt - pb;
    const x = t => pl + iw * (t / horizon);
    const y = r => pt + ih * (1 - Math.max(0, Math.min(1, r)));

    let inner = '';
    // 水平格線與軸標
    [1, 0.8, 0.6, 0.4, 0.2, 0].forEach(r => {
      inner += `<line class="rt-grid" x1="${pl}" y1="${y(r).toFixed(1)}" x2="${W - pr}" y2="${y(r).toFixed(1)}"/>`;
      inner += `<text class="rt-axis" x="${pl - 8}" y="${(y(r) + 3.5).toFixed(1)}" text-anchor="end">${r.toFixed(1)}</text>`;
    });
    // 垂直日數刻度
    const xticks = [];
    for (let t = 0; t <= horizon; t += 30) xticks.push(t);
    if (xticks[xticks.length - 1] !== horizon) xticks.push(horizon);
    xticks.forEach(t => {
      inner += `<line class="rt-grid-v" x1="${x(t).toFixed(1)}" y1="${pt}" x2="${x(t).toFixed(1)}" y2="${pt + ih}"/>`;
      inner += `<text class="rt-axis" x="${x(t).toFixed(1)}" y="${(pt + ih + 18).toFixed(1)}" text-anchor="middle">${t}日</text>`;
    });
    // 閾值線：R=0.9（穩固底線）、R=0.8（建議複習門檻）
    inner += `<line class="rt-thr rt-thr9" x1="${pl}" y1="${y(0.9).toFixed(1)}" x2="${W - pr}" y2="${y(0.9).toFixed(1)}"/>`;
    inner += `<text class="rt-thr-label rt-thr9-label" x="${W - pr}" y="${(y(0.9) - 5).toFixed(1)}" text-anchor="end">R=0.9 穩固線</text>`;
    inner += `<line class="rt-thr rt-thr8" x1="${pl}" y1="${y(0.8).toFixed(1)}" x2="${W - pr}" y2="${y(0.8).toFixed(1)}"/>`;
    inner += `<text class="rt-thr-label rt-thr8-label" x="${W - pr}" y="${(y(0.8) - 5).toFixed(1)}" text-anchor="end">R=0.8 複習門檻</text>`;

    // 曲線（先畫參考最小值，最後畫中位主線，避免主線被遮）
    const order = ['min_observed', 'q1', 'q3', 'max_observed', 'median'];
    const byKey = {};
    reps.forEach(r => { byKey[r.key] = r; });
    order.forEach(key => {
      const rep = byKey[key];
      if (!rep || !Array.isArray(rep.points)) return;
      const cls = 'rt-cv rt-cv-' + key;
      const dAttr = rep.points.map((p, i) => (i ? 'L' : 'M') + x(p.t).toFixed(1) + ' ' + y(p.r).toFixed(1)).join(' ');
      inner += `<path class="${cls}" d="${dAttr}"/>`;
      if (Number.isFinite(Number(rep.cross_r08))) {
        inner += `<circle class="rt-cross" cx="${x(rep.cross_r08).toFixed(1)}" cy="${y(0.8).toFixed(1)}" r="3"/>`;
      }
    });
    return `<svg class="rt-curve" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="FSRS-6 模型理論遺忘曲線">${inner}</svg>`;
  }

  function curveLegend(d) {
    const reps = ((d.theoretical_curve || {}).representatives) || [];
    if (!reps.length) return '<div class="rt-nodata"><b>尚無模型穩定性資料</b></div>';
    return `<div class="rt-legend">${reps.map(r => {
      const cls = 'rt-legend-chip rt-cv-' + r.key;
      const c8 = Number.isFinite(Number(r.cross_r08)) ? `R=0.8 約第 ${num2(r.cross_r08)} 日` : '無交點';
      return `<span class="${cls}"><i></i>${esc(r.label)}（S=${num2(r.stability)}）· ${esc(c8)}</span>`;
    }).join('')}</div>`;
  }

  function theoreticalSection(d) {
    const tc = d.theoretical_curve || {};
    return `<div class="card rt-card">
      ${sectionTitle('理論遺忘曲線（FSRS-6 模型預測）', '給定穩定性 S 的 R(t)；個人實證僅覆蓋未滿 3 日')}
      ${curveSvg(d)}
      ${curveLegend(d)}
      <p class="rt-note">${esc(tc.note || '長期下降段來自模型外推；三角交點為各曲線跌破 R=0.8 的位置。')}</p>
    </div>`;
  }

  /* ================= ③ 考試日投影：不再複習 ＋ 及時複習情境（assumptions 註記） ================= */
  function examSection(d) {
    const ep = d.exam_projection || {};
    const nr = ep.no_review || {};
    const tr = ep.timely_review || {};
    const bands = nr.bands || {};
    const bandLine = ['solid', 'fair', 'declining', 'critical'].map(k => {
      const meta = bandMeta(k);
      return `<span class="rt-tag ${meta.cls}">${esc(meta.label)} ${intOrDash(bands[k])}</span>`;
    }).join('');
    return `<div class="card rt-card">
      ${sectionTitle('考試日留存投影', `${ep.exam_date || '—'} · 距今約 ${num2(ep.days_to_exam)} 日 · 模型推估，非分數預測`)}
      <div class="rt-exam-grid">
        <div class="rt-exam-block">
          <div class="rt-subhead">情境 A：自上次複習後不再複習</div>
          <div class="rt-exam-big">${pct1(nr.avg_r_exam)}</div>
          <div class="rt-hero-cap">考試日模型平均 R（${intOrDash(nr.valid_cards)} 張）</div>
          <div class="rt-tag-row">${bandLine}</div>
          <p class="rt-assume">${esc(nr.assumption || '')}</p>
        </div>
        <div class="rt-exam-block rt-exam-alt">
          <div class="rt-subhead">情境 B：R=0.8 前及時複習（理想示意）</div>
          <div class="rt-exam-big rt-exam-big-alt">${pct1(tr.illustrative_coverage)}</div>
          <div class="rt-hero-cap">考試前可排上 R=0.8 節點：${intOrDash(tr.schedulable_before_exam)}／${intOrDash(tr.valid_cards)} 張</div>
          <div class="rt-chip-row">
            ${chip('門檻 R', pct1(tr.threshold))}
            ${chip('節點在考試後', intOrDash(tr.after_exam) + ' 張', 'rt-chip-muted')}
            <span class="rt-badge-model">模型推估 · 示意情境 · 不構成結果承諾</span>
          </div>
          <p class="rt-assume">${esc(tr.assumption || '')}</p>
        </div>
      </div>
    </div>`;
  }

  /* ================= ④ 最佳複習時機清單（按急迫度） ================= */
  function timingSection(d) {
    const rt = d.review_timing || {};
    const items = Array.isArray(rt.items) ? rt.items : [];
    if (!items.length) {
      return `<div class="card rt-card">${sectionTitle('最佳複習時機（R=0.8）')}
        <div class="rt-nodata"><b>尚無可排程卡片</b><span class="muted">完成作答並累積穩定性後，此處會依急迫度列出建議複習日。</span></div>
      </div>`;
    }
    const rows = items.map(it => {
      const meta = bandMeta(it.health_band);
      const urgent = !!it.urgent;
      const remain = it.remaining_days;
      const remainText = remain == null ? '—' : (remain <= 0 ? `已過 ${Math.abs(remain).toFixed(1)} 日` : `${remain.toFixed(1)} 日內`);
      return `<div class="rt-row ${urgent ? 'rt-row-urgent' : ''}">
        <div class="rt-row-main">
          <b>${esc(it.subject_name)}</b>
          <span class="rt-row-qid">${esc(it.qid)}</span>
          <span class="rt-tag ${meta.cls}">${esc(meta.label)}</span>
        </div>
        <div class="rt-row-meta">
          <span class="rt-row-date">建議 ${esc(it.suggested_date || '—')}</span>
          <span class="rt-row-remain ${urgent ? 'rt-row-remain-bad' : ''}">${esc(remainText)}</span>
          <span class="rt-row-t8">t8≈${num2(it.t8_days)} 日</span>
        </div>
      </div>`;
    }).join('');
    return `<div class="card rt-card">
      ${sectionTitle('最佳複習時機', `反解 R=0.8：${esc(rt.formula || 't8 ≈ 2.4 × S')}`)}
      <div class="rt-list">${rows}</div>
      <p class="rt-note">清單由後端依建議日距今天數由小到大排序；越前面越急迫。日期為模型節點，實際可配合每日配額彈性調整。</p>
    </div>`;
  }

  /* ================= ⑤ 實證分桶（稀疏誠實標註） ================= */
  function empiricalSection(d) {
    const em = d.empirical || {};
    const buckets = Array.isArray(em.buckets) ? em.buckets : [];
    const rows = buckets.map(b => {
      const sparse = !b.has_sample;
      return `<div class="rt-emp-row ${sparse ? 'rt-emp-sparse' : ''}">
        <div class="rt-emp-label"><b>${esc(b.label)}</b>${sparse ? '<span class="rt-emp-empty">無樣本</span>' : ''}</div>
        <div class="rt-emp-meta">
          <span>樣本 n=${intOrDash(b.n)}</span>
          <span>答對 ${intOrDash(b.later_ok)}</span>
          <b class="${sparse ? 'rt-emp-null' : ''}">${b.has_sample ? pct1(b.retention) : '模型預測'}</b>
        </div>
      </div>`;
    }).join('');
    return `<div class="card rt-card">
      ${sectionTitle('個人作答實證分桶', `官方題連續作答成對，共 ${intOrDash(em.total_pairs)} 對；變體題未納入`)}
      <div class="rt-emp-grid">${rows}</div>
      <p class="rt-note">${esc(em.note || '')}</p>
      ${em.long_term_model_predicted ? '<p class="rt-warn-line">3 日以上各桶 n=0：目前沒有個人長期遺忘實證，長期曲線僅為 FSRS 模型預測，請勿當作已量到的個人數據。</p>' : ''}
    </div>`;
  }

  /* ================= ⑥ 假設與限制 ================= */
  function assumptionsSection(d) {
    const items = Array.isArray(d.assumptions) ? d.assumptions.filter(x => typeof x === 'string' && x.trim()) : [];
    return `<div class="card rt-card">
      ${sectionTitle('模型假設與限制', '前提不成立時，下列數字應打折參考')}
      ${items.length ? `<ul class="rt-assume">${items.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : '<div class="rt-nodata"><b>後端未提供假設清單</b></div>'}
      <p class="rt-disclaimer">本頁所有 R 與日期皆為模型推估，用途是識別該先複習哪些卡片；不對實際考試分數或錄取結果做承諾。</p>
    </div>`;
  }

  /* ================= 視圖註冊 ================= */
  V.retention = {
    id: 'retention',
    label: '記憶留存',
    icon: ICON,
    render: async function (view) {
      view.innerHTML = `<div class="rt-stack"><div class="card rt-card">
        <div class="section-title">記憶留存載入中…</div>
        <p class="muted">讀取 FSRS-6 模型留存分析；本頁為唯讀純記憶體計算，不寫入作答紀錄、不更動排程。</p>
      </div></div>`;
      try {
        const d = await T.api('GET', '/api/retention');
        if (!d || !d.overview || Number(d.overview.valid_cards) === 0) {
          view.innerHTML = `<div class="rt-stack"><div class="card rt-card">
            ${sectionTitle('記憶留存實驗室')}
            <div class="rt-nodata"><b>尚無足夠模型值</b><span class="muted">${esc((d && d.overview && d.overview.model_unavailable) ? '目前卡片缺少 FSRS 穩定性欄位；完成幾輪作答後重新進入本頁。' : '完成作答並累積 SRS 穩定性後，此頁會呈現留存曲線與複習時機。')}</span></div>
          </div></div>`;
          return;
        }
        view.innerHTML = `<div class="rt-stack">
          ${overviewSection(d)}
          ${theoreticalSection(d)}
          ${examSection(d)}
          ${timingSection(d)}
          ${empiricalSection(d)}
          ${assumptionsSection(d)}
        </div>`;
      } catch (e) {
        view.innerHTML = `<div class="rt-stack"><div class="rt-card rt-error">
          <div class="section-title">記憶留存資料取得失敗</div>
          <p class="muted">${esc(e && e.message ? e.message : '無法連線至留存分析端點，請稍後重新進入。')}；此失敗不影響刷題、錯題本與模擬考等既有功能。</p>
          <p class="muted">本頁不會以快取或假資料填滿畫面；待端點可用後重新點入「記憶留存」即可重新計算。</p>
        </div></div>`;
      }
    }
  };
})();
