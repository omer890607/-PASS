/*
 * v03.js — v0.3 三個學習分析頁與技巧四區升級。
 * 資料來源：/api/records/analysis、/api/analytics、/api/plan、/api/mock/history、/api/tips。
 * 設計原則：沿用 styles.css；無資料時優先引導，不顯示假 0%；圖表只使用內嵌 SVG，不引入外部套件。
 */
'use strict';
(function () {
  const T = window.T;
  if (!T) return;
  const V = window.VIEWS = window.VIEWS || {};
  const esc = T.esc;

  function subjName(sid) { return T.state.scoring?.subjects?.[sid]?.name || sid || '未標科'; }
  function pct(n, d = 1) { return Number.isFinite(Number(n)) ? (Number(n) * 100).toFixed(d) + '%' : '—'; }
  function pctValue(n) { return Number.isFinite(Number(n)) ? Math.round(Number(n) * 1000) / 10 : null; }
  function fmtDate(iso) { if (!iso) return '—'; const d = new Date(iso); if (isNaN(d)) return String(iso).slice(0, 10); return d.toLocaleString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }); }
  function fmtDay(iso) { if (!iso) return '—'; const d = new Date(iso); return isNaN(d) ? String(iso).slice(0, 10) : d.toLocaleDateString('zh-TW'); }
  function subjectWeight(sid) { return Number(T.state.scoring?.subjects?.[sid]?.weight || 0); }
  function officialThresholds() {
    const pass = T.state.scoring?.official_pass || {};
    return { avg: Number(pass.average_min ?? 60), english: Number(pass.english_min ?? 50) };
  }
  function customThresholds() {
    const g = T.state.scoring?.ability?.gates || {};
    return { avg: Number(g.mock_avg_last2_min ?? 70), english: Number(g.english_mock_min ?? 60), anySubject: Number(g.any_subject_mock_min ?? 55) };
  }
  // 以下為考點診斷燈號的顯示分層，不是官方及格線或自訂上場門檻。
  const kpDiagnostic = { mustWinMin: 0.70, shouldWinMin: 0.60, sampleMin: 5 };

  async function commonData() {
    const [rec, analytics, plan, mock] = await Promise.all([
      T.api('GET', '/api/records/analysis'),
      T.api('GET', '/api/analytics').catch(() => ({ data: {} })),
      T.api('GET', '/api/plan').catch(() => ({ queue: { buckets: {} } })),
      T.api('GET', '/api/mock/history').catch(() => ({ history: [] }))
    ]);
    return { rec, analytics: analytics.data || {}, plan, mock: mock.history || [] };
  }

  function guideBlock(emptyText) {
    return `<div class="card v3-empty">
      <div class="section-title">先累積真實作答紀錄</div>
      <p>${esc(emptyText || '先做一次 230 題摸底考或每日佇列，才有可分析的弱項、紀錄與報告；目前不會以 0% 或紅色假資料判斷能力。')}</p>
      <div class="row" style="margin-top:12px">
        <button class="btn btn-primary" data-goto="mock">開始摸底考</button>
        <button class="btn btn-ghost" data-goto="practice" data-param="queue:new">開始每日佇列</button>
        <button class="btn btn-ghost" data-goto="practice" data-param="queue:review">先複習錯題</button>
      </div>
    </div>`;
  }

  function kpRows(rec) {
    const out = [];
    for (const [id, st] of Object.entries(rec.kpStatsMap || {})) {
      const tier = rec.tierMap[id] || { tier: 'unclassified', title: st.title, subject: st.subject };
      const agg = rec.kpAggregate[id] || { attempts: 0, correct: 0 };
      const acc = agg.attempts ? agg.correct / agg.attempts : null;
      const eligible = agg.attempts >= kpDiagnostic.sampleMin;
      let flag = 'neutral';
      if (eligible && tier.tier === 'must_win' && acc < kpDiagnostic.mustWinMin) flag = 'red';
      else if (eligible && tier.tier === 'should_win' && acc < kpDiagnostic.shouldWinMin) flag = 'yellow';
      else if (eligible && ((tier.tier === 'must_win' && acc >= kpDiagnostic.mustWinMin) || (tier.tier === 'should_win' && acc >= kpDiagnostic.shouldWinMin))) flag = 'green';
      const threshold = tier.tier === 'must_win' ? kpDiagnostic.mustWinMin : tier.tier === 'should_win' ? kpDiagnostic.shouldWinMin : null;
      out.push({
        id, title: st.title || tier.title || id, subject: st.subject || tier.subject,
        historical: Number(st.count || tier.count || 0), attempts: agg.attempts, correct: agg.correct,
        acc, eligible, flag, tier: tier.tier, threshold, reason: tier.reason || '', est_per_exam: tier.est_questions_per_exam || 0,
        question_ids: tier.question_ids || st.question_ids || []
      });
    }
    return out;
  }

  function rankedNeeds(rows) {
    return rows.filter(r => r.eligible && (r.flag === 'red' || r.flag === 'yellow'))
      .sort((a, b) => {
        const pri = (b.flag === 'red') - (a.flag === 'red');
        if (pri) return pri;
        const gapA = a.historical * (1 - (a.acc || 0));
        const gapB = b.historical * (1 - (b.acc || 0));
        return gapB - gapA || a.attempts - b.attempts;
      });
  }

  function subjectHistorical(rows) {
    const m = {};
    for (const r of rows) m[r.subject] = (m[r.subject] || 0) + r.historical;
    return m;
  }

  function estimateGain(row, histBySubject) {
    const denom = Math.max(1, histBySubject[row.subject] || row.historical);
    const target = 0.80;
    const improve = Math.max(0, target - (row.acc || 0));
    const gain = row.historical / denom * improve * (subjectWeight(row.subject) * 100);
    return { improve, gain, formula: `${row.historical} ÷ ${Math.round(denom)} × (80% − ${pct(row.acc)}) × ${subjectWeight(row.subject) * 100} 分權重 ≈ ${gain.toFixed(2)} 分` };
  }

  /* ===================== 任務一：📊 我的弱項與補強 ===================== */
  V.weakplan = { id: 'weakplan', label: '弱項補強', icon: '📊', render: async function (view) {
    view.innerHTML = '<div class="card"><div class="section-title">載入弱項分析中…</div><p class="muted">正在合併作答紀錄、SRS、模擬考與考點路線。</p></div>';
    const common = await commonData();
    const rec = common.rec;
    const totalAttempts = rec.official.totalAttempts || 0;
    if (!totalAttempts) {
      view.innerHTML = guideBlock('尚未有官方真題作答紀錄；完成 230 題摸底考或每日佇列後，這裡會列出必拿紅燈、應拿黃燈與補強動作。');
      return;
    }
    const rows = kpRows(rec);
    const needs = rankedNeeds(rows);
    const top = needs.slice(0, 3);
    const actionIds = new Set(top.map(r => r.id));
    const fallback = rows.filter(r => r.eligible && !actionIds.has(r.id))
      .sort((a, b) => b.historical - a.historical || b.attempts - a.attempts)
      .slice(0, Math.max(0, 3 - top.length));
    const actionList = [...top, ...fallback];
    const histBy = subjectHistorical(rows);
    const routeRows = rows.filter(r => r.tier === 'must_win' || r.tier === 'should_win');
    const achieved = routeRows.filter(r => r.eligible && ((r.tier === 'must_win' && (r.acc || 0) >= kpDiagnostic.mustWinMin) || (r.tier === 'should_win' && (r.acc || 0) >= kpDiagnostic.shouldWinMin)));
    const red = routeRows.filter(r => r.flag === 'red').length;
    const yellow = routeRows.filter(r => r.flag === 'yellow').length;
    const unreviewed = routeRows.filter(r => !r.eligible).length;
    const missing = routeRows.length - achieved.length;

    let hero = '<div class="card v3-hero"><div class="section-title">一句結論</div>';
    if (top.length) {
      const first = top[0];
      hero += `<div class="v3-hero-line">你現在最該補：<b>${esc(subjName(first.subject))} ${esc(first.title)}</b>（${first.tier === 'must_win' ? '必拿' : '應拿'}、歷屆 ${first.historical} 題、正確率 ${pct(first.acc)}、作答 ${first.attempts} 次）</div>`;
      hero += '<div class="row" style="margin-top:12px">';
      actionList.forEach((r, i) => {
        const qid = r.question_ids[0];
        const label = i < top.length ? `動作 ${i + 1}：補「${r.title}」` : `鞏固 ${i + 1}：「${r.title}」`;
        hero += `<button class="btn ${i === 0 ? 'btn-primary' : 'btn-ghost'}" data-goto="practice" data-param="kp:${esc(r.id)}">${esc(label)}</button>`;
        if (qid) hero += `<button class="btn btn-ghost" data-goto="practice" data-param="single:${esc(qid)}">先看首題</button>`;
      });
      hero += '</div>';
    } else {
      hero += `<div class="v3-hero-line">目前還沒有達到樣本門檻（≥5 次作答）的紅／黃燈考點；先累積題量，避免只依單題錯題判斷弱點。</div><div class="row" style="margin-top:12px"><button class="btn btn-primary" data-goto="practice" data-param="queue:new">先做每日佇列</button><button class="btn btn-ghost" data-goto="mock">先做摸底考</button></div>`;
    }
    hero += `<div class="muted" style="margin-top:10px">考點診斷顯示線：必拿 &lt;70% 列紅燈、應拿 &lt;60% 列黃燈；此分層只協助複習排序，不是官方及格線或自訂上場門檻。同層以「歷屆題數 × (1 − 歷屆考點正確率)」的缺口由大到小排序；樣本 &lt;5 不進入上方動作。</div></div>`;

    const estimateCards = top.map(r => {
      const e = estimateGain(r, histBy);
      return `<div class="card v3-estimate"><b>[推算] ${esc(r.title)}</b>
        <div class="muted">目標：拉到 80% 正確率</div>
        <div class="v3-formula">${esc(e.formula)}</div>
        <div>預估加約 <b class="v3-gain">+${e.gain.toFixed(2)}</b> 分（備考權重模型）</div></div>`;
    }).join('') || '<p class="muted">目前沒有足夠樣本可供加分推算；完成 ≥5 次作答後才會顯示。</p>';

    const tierLabel = t => ({ must_win: '必拿', should_win: '應拿', can_skip: '可放', unclassified: '未分層' }[t] || t);
    const flagLabel = f => ({ red: '紅燈', yellow: '黃燈', green: '達標', neutral: '中性' }[f] || f);
    const tableRows = rows.sort((a, b) => (b.historical - a.historical)).map(r => `
      <tr class="v3-row-${r.flag}">
        <td>${esc(subjName(r.subject))}</td><td>${esc(r.title)}<div class="muted">${esc(r.id)}</div></td>
        <td>${r.historical}</td><td>${r.attempts}</td><td>${pct(r.acc)}</td>
        <td><span class="v3-chip v3-chip-${r.flag}">${tierLabel(r.tier)} / ${flagLabel(r.flag)}</span></td>
        <td>${r.eligible ? '' : '<span class="badge badge-soft">樣本不足，僅供參考</span>'}</td>
        <td>${r.eligible ? `<button class="btn btn-ghost btn-sm" data-goto="practice" data-param="kp:${esc(r.id)}">練此 KP</button>` : '—'}</td>
      </tr>`).join('');

    view.innerHTML = `
      ${hero}
      <div class="grid grid-3" style="margin-top:14px">
        <div class="card"><b>必拿＋應拿考點</b><div class="v3-big">${routeRows.length}</div><div class="muted">由考點路線彙整；必拿 ${rows.filter(r => r.tier === 'must_win').length}＋應拿 ${rows.filter(r => r.tier === 'should_win').length}</div></div>
        <div class="card"><b>已達標</b><div class="v3-big v3-green">${achieved.length}</div><div class="muted">紅燈 ${red}｜黃燈 ${yellow}</div></div>
        <div class="card"><b>離路線還差</b><div class="v3-big v3-red">${missing}</div><div class="muted">其中樣本不足 ${unreviewed} 個，需先作答</div></div>
      </div>
      <div class="section-title">分數影響估算 <span class="hint">[推算] 依 113–115 題數分佈，不是今年命題預測，也不保證及格</span></div>
      <div class="grid grid-3">${estimateCards}</div>
      <div class="section-title">考點 × 我的表現 × 路線定位</div>
      <div class="card" style="padding:10px;overflow:auto"><table class="tbl"><thead><tr><th>科目</th><th>考點</th><th>歷屆題數</th><th>我的作答數</th><th>我的正確率</th><th>路線定位／燈號</th><th>樣本提醒</th><th>動作</th></tr></thead><tbody>${tableRows}</tbody></table></div>
      <div class="muted" style="margin-top:10px">官方及格規則仍以 config/scoring.json 為準；本頁權重模型只作備考分配，不替代正式模擬考成績判讀。</div>`;
  }};

  /* ===================== 任務 A：📋 做題紀錄 ===================== */
  const REC = { scope: 'official', rows: [], meta: {}, limit: 20, filters: { subject: '', year: '', result: '', cause: '', kp: '', range: 'all', q: '' } };
  function recordRows(rec) { return REC.scope === 'variant' ? rec.variantRows || [] : rec.rows || []; }
  function recordMeta(rec) { return REC.scope === 'variant' ? rec.variantMeta || {} : rec.qmeta || {}; }
  function applyRecordFilters(rows) {
    const f = REC.filters;
    return rows.filter(r => {
      if (f.subject && r.subject !== f.subject) return false;
      if (f.year && String(r.year || '') !== f.year) return false;
      if (f.result && (f.result === 'ok') !== !!r.ok) return false;
      if (f.cause && r.cause !== f.cause) return false;
      if (f.kp && !(r.kp || []).includes(f.kp)) return false;
      if (f.q && !(r.stem || '').toLowerCase().includes(f.q.toLowerCase())) return false;
      if (f.range !== 'all') {
        const d = new Date(r.t).getTime();
        if (f.range === 'today' && fmtDay(r.t) !== fmtDay(new Date().toISOString())) return false;
        if (f.range === '7' && Date.now() - d > 7 * 86400000) return false;
        if (f.range === '30' && Date.now() - d > 30 * 86400000) return false;
      }
      return true;
    }).sort((a, b) => String(b.t).localeCompare(String(a.t)));
  }
  function csvHref() {
    const p = new URLSearchParams({ scope: REC.scope, range: REC.filters.range });
    Object.entries({ subject: REC.filters.subject, year: REC.filters.year, result: REC.filters.result, cause: REC.filters.cause, kp: REC.filters.kp, q: REC.filters.q }).forEach(([k, v]) => { if (v) p.set(k, v); });
    return '/api/records/export-csv?' + p.toString();
  }
  V.records = { id: 'records', label: '做題紀錄', icon: '📋', render: async function (view) {
    view.innerHTML = '<div class="card"><div class="section-title">載入作答紀錄中…</div></div>';
    const common = await commonData();
    REC.data = common.rec;
    REC.rows = recordRows(common.rec);
    REC.meta = recordMeta(common.rec);
    if (!REC.rows.length && REC.scope === 'official') {
      view.innerHTML = guideBlock('目前沒有官方真題作答紀錄；開始每日佇列或摸底考後，此頁會逐題保留時間、選項、正解、錯因與 SRS 複習日。');
      return;
    }
    function draw() {
      const rec = REC.data;
      const rows = applyRecordFilters(REC.rows);
      const scopeStat = REC.scope === 'variant' ? rec.variant : rec.official;
      const unique = new Set(rows.map(r => r.qid)).size;
      const avg = unique ? rows.length / unique : 0;
      const years = [...new Set(REC.rows.map(r => r.year).filter(Boolean))].sort().reverse();
      const kps = [...new Set(REC.rows.flatMap(r => r.kp || []))].sort();
      const causeOptions = (rec.error_causes || []).map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join('');
      const visible = rows.slice(0, REC.limit);
      const rowsHtml = visible.map(r => {
        const m = REC.meta[r.qid] || {};
        return `<tr>
          <td class="nowrap">${fmtDate(r.t)}</td>
          <td><button class="link-btn" data-expand-qid="${esc(r.qid)}">${esc(r.qid)}</button><div class="muted">#${r.attempt_index}/${r.attempts_total}</div></td>
          <td>${esc(subjName(r.subject))}</td><td>${esc(r.year || '—')}</td>
          <td class="cell-stem">${esc((r.stem || '').slice(0, 40))}</td>
          <td><b>${esc(r.pick || '—')}</b></td><td>${esc(r.correct || '—')}</td>
          <td>${r.ok ? '<span class="v3-chip v3-chip-green">對</span>' : '<span class="v3-chip v3-chip-red">錯</span>'}</td>
          <td>${esc((rec.error_causes || []).find(c => c.id === r.cause)?.label || r.cause || '—')}</td>
          <td class="cell-stem">${(r.kp || []).map(k => esc(rec.tierMap[k]?.title || rec.kpStatsMap[k]?.title || k)).join('；')}</td>
          <td>${r.attempts_total}</td>
        </tr><tr class="v3-detail-row" data-detail-qid="${esc(r.qid)}" hidden><td colspan="11">${detailHtml(r.qid, m)}</td></tr>`;
      }).join('') || '<tr><td colspan="11" class="muted">符合篩選條件的紀錄為 0 筆。</td>';

      view.innerHTML = `
      <div class="grid grid-3">
        <div class="card"><b>總作答次數</b><div class="v3-big">${scopeStat.totalAttempts || 0}</div><div class="muted">${REC.scope === 'variant' ? 'AI 變體獨立統計，不併入真題' : '官方真題作答'}</div></div>
        <div class="card"><b>已答題數</b><div class="v3-big">${scopeStat.uniqueQuestions || 0}<span class="muted"> / ${REC.scope === 'variant' ? 200 : 690}</span></div><div class="muted">平均每題作答 ${avg.toFixed(2)} 次</div></div>
        <div class="card"><b>整體正確率／近 7 天</b><div class="v3-big">${pctValue(scopeStat.accuracy ? scopeStat.accuracy / 100 : null)}%</div><div class="muted">近 7 天作答 ${scopeStat.last7Attempts || 0} 次</div></div>
      </div>
      <div class="card filter-bar" style="margin-top:14px">
        <div class="row">
          <button class="btn ${REC.scope === 'official' ? 'btn-primary' : 'btn-ghost'} btn-sm" data-scope="official">官方真題</button>
          <button class="btn ${REC.scope === 'variant' ? 'btn-primary' : 'btn-ghost'} btn-sm" data-scope="variant">AI 變體</button>
          <span class="badge badge-soft">符合 N 筆：${rows.length}</span>
          <a class="btn btn-accent btn-sm" href="${csvHref()}" download>匯出 CSV（UTF-8 BOM）</a>
        </div>
        <div class="row" style="margin-top:10px">
          <select id="rfSubject" class="input"><option value="">全部科目</option>${Object.keys(T.state.scoring?.subjects || {}).map(s => `<option value="${s}">${esc(subjName(s))}</option>`).join('')}</select>
          <select id="rfYear" class="input"><option value="">全部年度</option>${years.map(y => `<option value="${esc(y)}">${esc(y)}</option>`).join('')}</select>
          <select id="rfResult" class="input"><option value="">全部對錯</option><option value="ok">答對</option><option value="no">答錯</option></select>
          <select id="rfCause" class="input"><option value="">全部錯因</option>${causeOptions}</select>
          <select id="rfKp" class="input"><option value="">全部考點</option>${kps.map(k => `<option value="${esc(k)}">${esc(rec.tierMap[k]?.title || rec.kpStatsMap[k]?.title || k)}</option>`).join('')}</select>
          <select id="rfRange" class="input"><option value="all">全部日期</option><option value="today">今天</option><option value="7">近 7 天</option><option value="30">近 30 天</option></select>
          <input id="rfQ" class="input" placeholder="題幹關鍵字搜尋" style="min-width:180px">
          <button class="btn btn-ghost btn-sm" id="rfReset">重置篩選</button>
        </div>
      </div>
      <div class="card" style="margin-top:14px;padding:10px;overflow:auto"><table class="tbl record-table">
        <thead><tr><th>時間</th><th>題號</th><th>科目</th><th>年度</th><th>題幹摘要</th><th>我選</th><th>正解</th><th>對錯</th><th>錯因</th><th>考點</th><th>累計次數</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      ${rows.length > REC.limit ? `<button class="btn btn-ghost" id="rfMore" style="margin-top:10px">載入更多（顯示前 ${REC.limit} / 共 ${rows.length}）</button>` : ''}</div>`;

      // 還原篩選值
      ['subject', 'year', 'result', 'cause', 'kp', 'range'].forEach(k => { const el = document.getElementById('rf' + k[0].toUpperCase() + k.slice(1)); if (el) el.value = REC.filters[k] || (k === 'range' ? 'all' : ''); });
      document.getElementById('rfQ').value = REC.filters.q || '';
      document.querySelectorAll('[data-scope]').forEach(b => b.onclick = () => { REC.scope = b.dataset.scope; REC.limit = 20; REC.rows = recordRows(REC.data); REC.meta = recordMeta(REC.data); draw(); });
      ['subject', 'year', 'result', 'cause', 'kp', 'range'].forEach(k => { document.getElementById('rf' + k[0].toUpperCase() + k.slice(1)).onchange = e => { REC.filters[k] = e.target.value; REC.limit = 20; draw(); }; });
      document.getElementById('rfQ').onkeydown = e => { if (e.key === 'Enter') { REC.filters.q = e.target.value; REC.limit = 20; draw(); } };
      document.getElementById('rfReset').onclick = () => { REC.filters = { subject: '', year: '', result: '', cause: '', kp: '', range: 'all', q: '' }; REC.limit = 20; draw(); };
      const more = document.getElementById('rfMore'); if (more) more.onclick = () => { REC.limit += 20; draw(); };
      view.querySelectorAll('[data-expand-qid]').forEach(btn => btn.onclick = () => {
        const row = view.querySelector(`[data-detail-qid="${CSS.escape(btn.dataset.expandQid)}"]`);
        if (row) row.hidden = !row.hidden;
      });
    }
    function detailHtml(qid, m) {
      const all = (REC.rows.filter(r => r.qid === qid)).sort((a, b) => String(b.t).localeCompare(String(a.t)));
      const srs = REC.data.srs?.[qid];
      const history = all.map(r => `<li>${fmtDate(r.t)}｜選 ${esc(r.pick || '—')}｜${r.ok ? '對' : '錯'}｜${esc(REC.data.error_causes?.find(c => c.id === r.cause)?.label || r.cause || '—')}</li>`).join('');
      const kpLinks = (m.kp || []).map(k => {
        const title = REC.data.tierMap[k]?.title || REC.data.kpStatsMap[k]?.title || k;
        return `<button class="btn btn-ghost btn-sm" data-goto="practice" data-param="kp:${esc(k)}">知識卡／題組：${esc(title)}</button>`;
      }).join(' ') || '<span class="muted">無對應知識點</span>';
      return `<div class="v3-detail"><b>${esc(qid)} 完整作答史</b><ul>${history}</ul>
        <div><b>官方詳解：</b>${esc(m.explanation || '本機解析尚無內容。')}</div>
        <div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">${kpLinks}</div>
        <div class="muted" style="margin-top:6px">SRS：${esc(srs?.state || '尚未排程')}｜下次複習 ${esc(srs?.due || '—')}｜間隔 ${esc(srs?.interval ?? '—')} 天</div>
        <button class="btn btn-primary btn-sm" style="margin-top:8px" data-goto="practice" data-param="single:${esc(qid)}">重做此題</button></div>`;
    }
    draw();
  }};

  /* ===================== 任務二：技巧頁四區 ===================== */
  function statOf(x) {
    // 三種合法形狀：primary / backtest / overall；統一讀同一欄位。
    return x.primary || x.backtest || x.overall || {};
  }
  function fmtTipRate(raw, applied, correct, testable = true) {
    if (!applied || testable === false) return '—';
    if (typeof raw === 'number') return raw <= 1 ? (raw * 100).toFixed(1) + '%' : raw.toFixed(1) + '%';
    if (applied) return (correct / applied * 100).toFixed(1) + '%';
    return '—';
  }
  function fmtTipP(v, testable = true) {
    if (v == null || !Number.isFinite(Number(v)) || testable === false) return '—';
    const n = Number(v);
    if (n < 0.001) return '<0.001';
    return n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
  }
  function fmtTipCI(lo, hi, testable = true) {
    if (testable === false || lo == null || hi == null || !Number.isFinite(Number(lo)) || !Number.isFinite(Number(hi))) return '—';
    return `${(Number(lo) * 100).toFixed(1)}%–${(Number(hi) * 100).toFixed(1)}%`;
  }
  function fmtBaseline(b) {
    if (b == null || !Number.isFinite(Number(b))) return '—';
    return `${(Number(b) * 100).toFixed(0)}%`;
  }
  function fmtLift(lift) {
    if (lift == null || !Number.isFinite(Number(lift))) return null;
    return `${Number(lift) >= 0 ? '+' : ''}${(Number(lift) * 100).toFixed(1)}%`;
  }
  function normalizePerSubject(raw) {
    if (!raw) return {};
    if (Array.isArray(raw)) {
      const out = {};
      raw.forEach(v => {
        if (!v || !v.subject) return;
        out[v.subject] = {
          applied: Number(v.applied || 0),
          correct: Number(v.correct || 0),
          rate: v.rate == null ? null : Number(v.rate),
          baseline: v.baseline ?? null,
          ci_low: v.ci_low ?? null,
          ci_high: v.ci_high ?? null,
          p_upper: v.p_upper ?? null,
          p_lower: v.p_lower ?? null,
          p_value: v.p_value ?? null,
          significant: v.significant ?? null,
          testable: v.testable !== false,
          tail: v.tail || null,
          subject_name: v.subject_name
        };
      });
      return out;
    }
    return raw;
  }
  function normTip(x, cls) {
    const h = statOf(x);
    const reverse = cls === 'tip-reverse' || h.tail === 'lower' || h.significant_lower === true;
    const applied = Number(h.applied || 0);
    const correct = Number(h.correct || 0);
    const testable = h.testable !== false;
    const rawP = h.p_value ?? (reverse ? h.p_lower : h.p_upper);
    const p = applied && testable ? rawP : null;
    const per = normalizePerSubject(x.per_subject || h.per_subject || h.robustness?.by_subject);
    const baseline = h.baseline ?? x.baseline ?? null;
    const caveats = [].concat(
      Array.isArray(x.caveats) ? x.caveats : (typeof x.caveats === 'string' ? [x.caveats] : []),
      x.reason ? [x.reason] : [],
      x.warning ? [x.warning] : []
    );
    if (x.with_ties) {
      caveats.push(`並列最長附記：${x.with_ties.applied} 題、${x.with_ties.correct} 對；僅作附註，不併入主成功率，也不可直接對照 25% 基準。`);
    }
    if (!caveats.length) caveats.push('仍以知識判斷為主；技巧只作不會題的弱輔助，不用來推翻有把握答案。');
    const subRuleLabel = x.sub_rule && x.parent_tip
      ? `${x.parent_tip} 的加強條件（非獨立第二條）`
      : (x.sub_rule ? '加強子規則（非獨立第二條）' : '');
    return {
      id: x.id || '未編號',
      name: x.name || x.rule || '未命名技巧',
      applies: x.applies_to || (Array.isArray(x.applies_to_subjects) ? x.applies_to_subjects.map(subjName).join('、') : '見規則說明'),
      rule: x.rule || x.reason || '',
      steps: Array.isArray(x.steps) ? x.steps : [],
      per,
      applied,
      correct,
      testable,
      baseline,
      baselineText: fmtBaseline(baseline),
      lift: fmtLift(h.lift),
      reverse,
      rate: fmtTipRate(h.rate, applied, correct, testable),
      ci: fmtTipCI(h.ci_low, h.ci_high, testable),
      p,
      pLabel: reverse ? 'p（下尾）' : 'p（上尾）',
      subRuleLabel,
      caveats,
      cases: Array.isArray(x.cases) && x.cases.length ? x.cases : (x.evidence_example ? [x.evidence_example] : []),
      note: x.note || x.parent_note || h.note || ''
    };
  }
  function formatTipCase(c) {
    if (c == null) return '—';
    if (typeof c === 'string') return c;
    const subject = c.subject_name || c.subject || '';
    const pred = (c.rule_prediction || []).join('／') || '—';
    return `${subject} ${c.year || '—'}年 第${c.no || '—'}題：${c.stem_excerpt || ''}；正解：${c.answer || '—'}；規則預測：${pred}`;
  }
  function tipCard(x, cls) {
    const t = normTip(x, cls);
    const subjects = Object.entries(T.state.scoring?.subjects || {}).map(([sid]) => {
      const v = t.per[sid];
      if (!v || !Number(v.applied || 0) || v.testable === false) {
        return `<tr><td>${esc(subjName(sid))}</td><td>0 題可套用</td><td>該科不適用</td><td>—</td><td>—</td></tr>`;
      }
      const cellP = v.p_value ?? (cls === 'tip-reverse' || v.tail === 'lower' ? v.p_lower : v.p_upper);
      const cellTestable = v.testable !== false;
      return `<tr>
        <td>${esc(subjName(sid))}</td>
        <td>${Number(v.applied)} 題（答對 ${Number(v.correct || 0)}）</td>
        <td>${cellTestable && typeof v.rate === 'number' ? pct(v.rate) : '該科不適用'}</td>
        <td>${fmtTipP(cellP, cellTestable)}</td>
        <td>${fmtTipCI(v.ci_low, v.ci_high, cellTestable)}</td>
      </tr>`;
    }).join('');
    const steps = t.steps.length ? `<ol>${t.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '';
    const caveats = `<div><b>什麼時候不要用：</b><ul>${t.caveats.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>`;
    const cases = t.cases.length ? `<details><summary>展開案例（${t.cases.length}）</summary><ul>${t.cases.map(c => `<li>${esc(formatTipCase(c))}</li>`).join('')}</ul></details>` : '<p class="muted">目前未保留具體案例；分科缺樣本時以「該科不適用（0 題可套用）」標示。</p>';
    const badges = [
      t.subRuleLabel ? `<span class="badge badge-soft">${esc(t.subRuleLabel)}</span>` : '',
      t.reverse ? '<span class="badge badge-soft">用了更差</span>' : '',
      `<span class="badge badge-soft">命中率 ${esc(t.rate)}</span>`,
      `<span class="badge badge-soft">樣本 ${t.applied} 題（答對 ${t.correct}）</span>`,
      `<span class="badge badge-soft">對照基準 ${esc(t.baselineText)}</span>`,
      `<span class="badge badge-soft">95% CI ${esc(t.ci)}</span>`,
      `<span class="badge badge-soft">${esc(t.pLabel)} ${fmtTipP(t.p, t.testable)}</span>`,
      t.lift != null ? `<span class="badge badge-soft">lift ${esc(t.lift)}</span>` : ''
    ].filter(Boolean).join('');
    return `<article class="tip-card ${cls}">
      <b>${esc(t.name)}</b>
      <div class="muted" style="margin:4px 0 6px">編號：${esc(t.id)}｜適用：${esc(t.applies)}</div>
      <div class="muted" style="margin:6px 0">規則：${esc(t.rule || '見命中率與案例')}</div>
      <div class="row" style="gap:8px;flex-wrap:wrap">${badges}</div>
      ${steps}
      <details style="margin-top:8px" open><summary>分科表（樣本／命中率／p 值／CI）</summary><table class="tbl"><thead><tr><th>科目</th><th>樣本與答對</th><th>命中率</th><th>p 值</th><th>CI</th></tr></thead><tbody>${subjects}</tbody></table></details>
      ${cases}${caveats}
      ${t.note ? `<div class="muted" style="margin-top:6px">${esc(t.note)}</div>` : ''}
    </article>`;
  }
  V.tips = { id: 'tips', label: '考試技巧', icon: '💡', render: async function (view) {
    const res = await T.api('GET', '/api/tips').catch(() => ({ present: false, data: {} }));
    const d = res.data || {};
    const weakTested = Number(d.meta?.batch2?.candidates ?? d.meta?.candidate_summary?.batch2_tested ?? 13);
    const zones = [
      { key: 'tips', title: '有效（adopt）', cls: 'tip-adopt', items: d.tips || [], warn: '' },
      { key: 'weak', title: '弱效果（weak）', cls: 'tip-weak', items: d.weak || [], warn: (d.weak || []).length ? '' : `目前無達標弱效果規則；本輪第二批已測試 ${weakTested} 條候選，無任何規則同時達到 25–30% 且校正後顯著。` },
      { key: 'rejected', title: '本項經回測無效（rejected）', cls: 'tip-rejected', items: d.rejected || [], warn: '' },
      { key: 'reverse', title: '用了反而更差（reverse）', cls: 'tip-reverse', items: d.reverse || [], warn: '' }
    ];
    view.innerHTML = `<div class="card warning-banner" style="position:static;margin-bottom:14px"><b>重要前提：</b>技巧只用於不會的題提高猜對率，不能取代知識；先讀解析與知識卡，再使用分科與長度規則。</div>
      ${!res.present ? guideBlock('技巧回測資料尚未載入；真題、錯題與模擬考功能不受影響。') : ''}
      ${zones.map(z => `<div class="section-title">${esc(z.title)}（${z.items.length}）</div>${z.warn ? `<p class="muted">${esc(z.warn)}</p>` : ''}<div class="grid">${z.items.map(x => tipCard(x, z.cls)).join('') || '<p class="muted">本區目前沒有資料。</p>'}</div>`).join('')}`;
  }};
})();
