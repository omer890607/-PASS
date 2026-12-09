/*
 * healthcheck.js — 學習體檢中心（一頁式唯讀視覺化備考畫面）。
 * 資料來源：/api/dashboard、/api/records/analysis、六支 /api/diagnosis/* 與
 * /api/diagnosis/study-rhythm；全部為唯讀 GET，不呼叫任何寫入端點、不寫 records、
 * 不寫 localStorage。任一非關鍵端點失敗以 .catch 給安全空值，整頁不得白畫面。
 * 點擊一律由 ui.js 既有全域 [data-goto] 委派處理，本檔不自綁 click；圖表全為純 SVG。
 */
'use strict';
(function () {
  const T = window.T;
  if (!T) return;
  const V = window.VIEWS = window.VIEWS || {};
  const esc = T.esc;

  // 四科固定順序（practice/law/resources/english）；名稱仍以 scoring.subjects 為準。
  const SUBJ_ORDER = ['practice', 'law', 'resources', 'english'];
  const EST_TAG = '<span class="hc-est">[估算]</span>';

  // 後端 study-rhythm 尚未提供時的誠實限制清單（語義對應 server/diagnosis.js UNSUPPORTED）。
  const FALLBACK_UNSUPPORTED = [
    { id: 'speed', title: '答題速度', reason: '目前只記錄完成時間，沒有題目顯示時間，也沒有練習回合歸屬；無法計算平均秒數或判斷快慢。' },
    { id: 'guess_rate', title: '猜題率', reason: '沒有單題耗時與信心欄位，無法辨識「快答且答對」是否屬於猜測。' },
    { id: 'mock_timing_drop', title: '時間壓力掉幅', reason: '模擬考只持久化整場成績，沒有逐題提交時刻，無法切分前後段勝率變化。' },
    { id: 'recall_curve', title: '遺忘曲線 recall', reason: '只呈現既有 SRS 到期、逾期與間隔天數；不發明未被系統參數化的遺忘機率。' },
    { id: 'kp_stability', title: '考點穩定度', reason: 'streak 只限單題；考點掌握度為即時計算且不存快照，無法畫出跨日穩定度序列。' }
  ];

  function subjName(sid) { return T.state.scoring?.subjects?.[sid]?.name || sid || '未標科'; }
  function subjShort(sid) {
    const map = { practice: '實務', law: '法規', resources: '資源', english: '英語' };
    return map[sid] || subjName(sid);
  }
  function pctText(v) {
    if (v == null || Number.isNaN(Number(v))) return '—';
    const n = Number(v);
    return (n <= 1 ? Math.round(n * 1000) / 10 : Math.round(n * 10) / 10) + '%';
  }
  function fmtDateTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    const da = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${mo}/${da} ${hh}:${mm}`;
  }
  function daysLeft() {
    const raw = T.state.scoring?.exam_date;
    if (!raw) return null;
    const exam = new Date(raw + 'T00:00:00');
    if (Number.isNaN(exam.getTime())) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((exam.getTime() - today.getTime()) / 86400000));
  }
  function hcNoData(label) {
    return `<div class="hc-nodata"><b>尚無資料</b><span class="muted">${esc(label || '完成作答後此圖表會自動顯示；目前不繪製假圖、不給假分數。')}</span></div>`;
  }
  function sectionTitle(title, hint) {
    return `<div class="section-title">${esc(title)} ${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</div>`;
  }

  /* ---------- 平行抓取：非關鍵端點失敗給安全空值 ---------- */
  async function collect() {
    const [dash, analysis, map, causes, losses, blind, trend, recipe, rhythm] = await Promise.all([
      T.api('GET', '/api/dashboard').catch(() => null),
      T.api('GET', '/api/records/analysis').catch(() => null),
      T.api('GET', '/api/diagnosis/weakness-map').catch(() => null),
      T.api('GET', '/api/diagnosis/cause-cross').catch(() => null),
      T.api('GET', '/api/diagnosis/common-losses').catch(() => ({ items: [] })),
      T.api('GET', '/api/diagnosis/blind-spots').catch(() => ({ never_attempted: { count: 0, items: [] }, attempted_all_wrong: { count: 0, items: [] } })),
      T.api('GET', '/api/diagnosis/trend').catch(() => ({ weekly: { buckets: [], count: 0, trend: null }, mock: { exams: [] } })),
      T.api('GET', '/api/diagnosis/weekly-recipe').catch(() => ({ items: [] })),
      T.api('GET', '/api/diagnosis/study-rhythm').catch(() => null)
    ]);
    return { dash, analysis, map, causes, losses, blind, trend, recipe, rhythm };
  }

  /* ================= 純 SVG 作圖小工具（IIFE 內部，不污染全域） ================= */

  // 四科能力雷達：4 軸，含 60% 及格參考多邊形；樣本 0 的軸灰顯「無資料」。
  function radarSvg(accBy, attBy) {
    const w = 320, h = 300, cx = 160, cy = 142, R = 100;
    const n = SUBJ_ORDER.length;
    const ang = i => -90 + i * 360 / n;
    const pt = (r, i) => {
      const a = ang(i) * Math.PI / 180;
      return [cx + R * r * Math.cos(a), cy + R * r * Math.sin(a)];
    };
    const ring = r => SUBJ_ORDER.map((_, i) => pt(r, i).join(',')).join(' ');
    const rings = [0.2, 0.4, 0.6, 0.8, 1].map(r =>
      `<polygon points="${ring(r)}" fill="none" stroke="#E8E5E0" stroke-width="1"/>`).join('');
    const refPts = ring(0.6);
    const axes = SUBJ_ORDER.map((_, i) => {
      const [x, y] = pt(1, i);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#E8E5E0" stroke-width="1"/>`;
    }).join('');
    let valid = [];
    const dots = SUBJ_ORDER.map((sid, i) => {
      const att = attBy[sid] || 0;
      const acc = accBy[sid];
      if (!att || acc == null || Number.isNaN(Number(acc))) return '';
      const r = Math.max(0, Math.min(1, Number(acc)));
      valid.push([r, i]);
      const [x, y] = pt(r, i);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="var(--primary)"><title>${esc(subjName(sid))}：${pctText(acc)}</title></circle>`;
    }).join('');
    const dataPoly = valid.length
      ? `<polygon points="${valid.map(([r, i]) => pt(r, i).join(',')).join(' ')}" fill="var(--primary-soft)" fill-opacity="0.7" stroke="var(--primary)" stroke-width="2"/>`
      : '';
    const labels = SUBJ_ORDER.map((sid, i) => {
      const [x, y] = pt(1.22, i);
      const att = attBy[sid] || 0;
      const empty = !att || accBy[sid] == null;
      const val = empty ? '無資料' : pctText(accBy[sid]);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${empty ? 'var(--muted)' : 'var(--text)'}">${esc(subjShort(sid))}</text>
        <text x="${x.toFixed(1)}" y="${(y + 14).toFixed(1)}" text-anchor="middle" font-size="11" fill="${empty ? 'var(--muted)' : 'var(--primary)'}">${esc(val)}</text>`;
    }).join('');
    return `<svg class="hc-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="四科能力雷達">
      ${rings}${axes}
      <polygon points="${refPts}" fill="none" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="5 4" opacity="0.85"/>
      ${dataPoly}${dots}${labels}
      <text x="${cx}" y="${h - 5}" text-anchor="middle" font-size="11" fill="var(--muted)">虛線多邊形＝60% 參考線（顯示分層，非官方及格預測）</text>
    </svg>`;
  }

  // 甜甜圈：錯題類型分布；零標記時由呼叫端改顯示 no-data。
  function donutSvg(segments, markedTotal) {
    if (!segments.some(s => s.count > 0)) return '';
    const size = 200, cx = 100, cy = 100, rOut = 78, rIn = 50;
    let a0 = 0;
    const paths = segments.map(s => {
      if (!s.count) return '';
      const frac = s.count / markedTotal;
      const a1 = a0 + frac * 360;
      const large = (a1 - a0) > 180 ? 1 : 0;
      const p = (r, deg) => {
        const rad = (deg - 90) * Math.PI / 180;
        return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
      };
      const [ox0, oy0] = p(rOut, a0), [ox1, oy1] = p(rOut, a1);
      const [ix1, iy1] = p(rIn, a1), [ix0, iy0] = p(rIn, a0);
      const d = `M${ox0.toFixed(1)} ${oy0.toFixed(1)} A${rOut} ${rOut} 0 ${large} 1 ${ox1.toFixed(1)} ${oy1.toFixed(1)} L${ix1.toFixed(1)} ${iy1.toFixed(1)} A${rIn} ${rIn} 0 ${large} 0 ${ix0.toFixed(1)} ${iy0.toFixed(1)} Z`;
      a0 = a1;
      return `<path d="${d}" fill="${s.color}" fill-opacity="0.85"><title>${esc(s.label)}：${s.count} 筆</title></path>`;
    }).join('');
    return `<svg class="hc-donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="錯題類型甜甜圈">
      ${paths}
      <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="22" font-weight="800" fill="var(--text)">${markedTotal}</text>
      <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="11" fill="var(--muted)">已標記錯因</text>
    </svg>`;
  }

  // 進步趨勢：每週正確率面圖（固定 0–100% 座標，避免誇大波動）。
  function trendSvg(buckets) {
    const valid = buckets.filter(b => b.accuracy != null && Number.isFinite(Number(b.accuracy)));
    if (valid.length < 2) return '';
    const w = 360, h = 150, padL = 30, padR = 12, padT = 12, padB = 26;
    const innerW = w - padL - padR, innerH = h - padT - padB;
    const xs = i => padL + (valid.length === 1 ? innerW / 2 : i * innerW / (valid.length - 1));
    const ys = r => padT + innerH - r * innerH;
    const grid = [0, 0.4, 0.6, 0.8, 1].map(g =>
      `<line x1="${padL}" y1="${ys(g)}" x2="${w - padR}" y2="${ys(g)}" stroke="${g === 0.6 ? 'var(--accent)' : '#EDEAE5'}" ${g === 0.6 ? 'stroke-dasharray="5 4"' : ''} stroke-width="1"/><text x="4" y="${ys(g) + 4}" font-size="10" fill="var(--muted)">${Math.round(g * 100)}</text>`).join('');
    const area = `M${xs(0).toFixed(1)} ${(padT + innerH).toFixed(1)} ` +
      valid.map((b, i) => `L${xs(i).toFixed(1)} ${ys(Number(b.accuracy)).toFixed(1)}`).join(' ') +
      ` L${xs(valid.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;
    const line = valid.map((b, i) => `${xs(i).toFixed(1)},${ys(Number(b.accuracy)).toFixed(1)}`).join(' ');
    const dots = valid.map((b, i) =>
      `<circle cx="${xs(i).toFixed(1)}" cy="${ys(Number(b.accuracy)).toFixed(1)}" r="3.5" fill="var(--primary)"><title>${esc(b.week_start)}：${pctText(b.accuracy)}（${b.attempts} 筆）</title></circle>`).join('');
    const labels = valid.map((b, i) => {
      if (valid.length > 8 && i % Math.ceil(valid.length / 8) !== 0 && i !== valid.length - 1) return '';
      return `<text x="${xs(i).toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="10" fill="var(--muted)">${esc(String(b.week_start).slice(5))}</text>`;
    }).join('');
    return `<svg class="hc-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="每週正確率趨勢">
      ${grid}
      <path d="${area}" fill="var(--primary-soft)" fill-opacity="0.55"/>
      <polyline points="${line}" fill="none" stroke="var(--primary)" stroke-width="2"/>
      ${dots}${labels}
    </svg>`;
  }

  // 覆蓋率環（stroke 圓環）。
  function ringSvg(pct) {
    const r = 30, c = 2 * Math.PI * r;
    const use = Math.max(0, Math.min(1, pct || 0));
    return `<svg class="hc-ring" viewBox="0 0 80 80" role="img" aria-label="知識點覆蓋率">
      <circle cx="40" cy="40" r="${r}" fill="none" stroke="#EDEAE5" stroke-width="9"/>
      <circle cx="40" cy="40" r="${r}" fill="none" stroke="var(--primary)" stroke-width="9"
        stroke-linecap="round" stroke-dasharray="${(use * c).toFixed(1)} ${c.toFixed(1)}"
        transform="rotate(-90 40 40)"/>
      <text x="40" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text)">${Math.round(use * 100)}%</text>
      <text x="40" y="54" text-anchor="middle" font-size="9.5" fill="var(--muted)">覆蓋率</text>
    </svg>`;
  }

  // 學習節奏日曆熱圖（純 SVG 週列格；色深＝當日 attempts；cap 最近 140 天避免過密）。
  function calendarSvg(days) {
    if (!days.length) return '';
    const windowed = days.slice(-140);
    const cell = 15, gap = 3, cols = 7;
    const first = new Date(windowed[0].date + 'T00:00:00');
    const padStart = (first.getDay() + 6) % 7; // 週一起算欄
    const totalCells = padStart + windowed.length;
    const rows = Math.ceil(totalCells / cols);
    const w = cols * (cell + gap) - gap;
    const h = 22 + rows * (cell + gap) - gap;
    const color = att => {
      if (!att) return '#F1EFEB';
      if (att <= 8) return '#D6EBE8';
      if (att <= 15) return '#8FC6BF';
      return 'var(--primary)';
    };
    const cells = windowed.map((d, idx) => {
      const k = padStart + idx;
      const col = k % cols, row = Math.floor(k / cols);
      const x = col * (cell + gap), y = 20 + row * (cell + gap);
      return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${color(d.attempts)}"><title>${esc(d.date)}：${d.attempts} 筆作答${d.accuracy != null ? '，正確率 ' + esc(pctText(d.accuracy)) : ''}</title></rect>`;
    }).join('');
    const heads = ['一', '二', '三', '四', '五', '六', '日'].map((d, i) =>
      `<text x="${i * (cell + gap) + cell / 2}" y="12" text-anchor="middle" font-size="10" fill="var(--muted)">${d}</text>`).join('');
    return `<svg class="hc-cal" viewBox="0 0 ${w} ${h}" role="img" aria-label="學習日曆熱圖">${heads}${cells}</svg>`;
  }

  /* ================= 各區塊渲染 ================= */

  function heroSection(d) {
    const official = d.analysis?.official || {};
    const totalAttempts = official.totalAttempts || 0;
    const uniqueQ = official.uniqueQuestions || 0;
    const totalQ = d.dash?.question_total || T.state.meta?.question_count || 0;
    const overall = official.accuracy;
    const dl = daysLeft();
    if (!totalAttempts) {
      return `<div class="card hc-card hc-hero">
        ${sectionTitle('學習現況總覽', '非及格預測、非官方分數')}
        <div class="hc-empty-hero">
          <div class="hc-slogan">從第一筆作答開始，體檢報告才有意義</div>
          <p class="muted">目前尚無真題作答紀錄；先完成每日佇列練習，或安排一場摸底考，再回來查看雷達、覆蓋率與趨勢。此頁不猜分數、不生成假成績。</p>
          <div class="row" style="margin-top:12px">
            <button class="btn btn-primary" data-goto="practice">先做 20 題每日佇列</button>
            <button class="btn btn-ghost" data-goto="mock">安排一場摸底考</button>
          </div>
        </div>
      </div>`;
    }
    return `<div class="card hc-card hc-hero">
      ${sectionTitle('學習現況總覽', '非及格預測、非官方分數')}
      <div class="hc-slogan">答對的每筆紀錄，匯成這張健康檢查表</div>
      <div class="hc-stat-grid">
        <div class="hc-stat"><div class="muted">已答題（不重複）</div><div class="hc-stat-num">${uniqueQ}<span class="hc-stat-den">／${totalQ || '—'}</span></div><div class="muted">真題題數</div></div>
        <div class="hc-stat"><div class="muted">累積作答筆數</div><div class="hc-stat-num">${totalAttempts}</div><div class="muted">含重練嘗試</div></div>
        <div class="hc-stat"><div class="muted">整體正確率</div><div class="hc-stat-num">${overall != null ? esc(pctText(overall)) : '—'}</div><div class="muted">真題作答加總</div></div>
        <div class="hc-stat"><div class="muted">距考試</div><div class="hc-stat-num">${dl == null ? '—' : dl}<span class="hc-stat-den">${dl == null ? '' : '天'}</span></div><div class="muted">${esc(T.state.scoring?.exam_date || '考期未設定')}</div></div>
      </div>
      <p class="hc-disclaimer">學習現況總覽，非及格預測、非官方分數；顏色與雷達皆為讀書規畫用顯示分層。</p>
    </div>`;
  }

  function radarSection(d) {
    if (!d.map) return `<div class="card hc-card">${sectionTitle('四科能力雷達')}${hcNoData('能力資料取得失敗')}</div>`;
    const accBy = {}, attBy = {};
    (d.map.subjects || []).forEach(s => { accBy[s.id] = s.accuracy; attBy[s.id] = s.attempts || 0; });
    const anyAtt = Object.values(attBy).some(v => v > 0);
    return `<div class="card hc-card">
      ${sectionTitle('四科能力雷達', '正確率；60% 為參考虛線')}
      ${anyAtt ? radarSvg(accBy, attBy) : hcNoData('尚未累積分科作答，雷達只顯示空軸')}
    </div>`;
  }

  function coverageSection(d) {
    if (!d.map) return `<div class="card hc-card">${sectionTitle('知識點覆蓋熱圖')}${hcNoData('覆蓋資料取得失敗')}</div>`;
    const allCells = (d.map.subjects || []).flatMap(s => s.cells || []);
    if (!allCells.length) return `<div class="card hc-card">${sectionTitle('知識點覆蓋熱圖')}${hcNoData('題庫考點中繼尚未載入')}</div>`;
    const touched = allCells.filter(c => (c.attempts || 0) > 0).length;
    const total = allCells.length || 64;
    if (!touched) return `<div class="card hc-card">${sectionTitle('知識點覆蓋熱圖', `已觸及 ${touched}／${total}`)}${hcNoData('尚未作答任何知識點，64 點皆為未觸及')}</div>`;
    const rows = (d.map.subjects || []).map(s => `
      <div class="hc-subj-block">
        <div class="hc-subj-head">
          <b>${esc(s.name)}</b>
          <span class="muted">${s.attempts || 0} 筆｜${s.accuracyText || '尚無資料'}</span>
        </div>
        <div class="hc-kp-grid">
          ${(s.cells || []).map(c => {
            const state = c.state || 'no_data';
            const meta = state === 'no_data' ? '未作答' : state === 'insufficient' ? `樣本不足（${c.attempts} 題）` : (c.accuracyText || '樣本不足');
            return `<button class="dg-cell dg-cell-${esc(state)} hc-kp-cell" data-goto="practice" data-param="kp:${esc(c.kpId)}" title="${esc(c.title)}：${meta}">
              <span class="dg-cell-title">${esc(c.title)}</span>
              <span class="dg-cell-meta">${esc(meta)}</span>
            </button>`;
          }).join('')}
        </div>
      </div>`).join('');
    return `<div class="card hc-card">
      <div class="hc-cov-head">
        ${sectionTitle('知識點覆蓋熱圖', `已觸及 ${touched}／64 個考點`)}
        ${ringSvg(touched / (total || 64))}
      </div>
      <div class="hc-legend">
        <span class="dg-dot dg-red"></span>必拿偏低
        <span class="dg-dot dg-yellow"></span>應拿偏低
        <span class="dg-dot dg-green"></span>達顯示門檻
        <span class="dg-dot dg-insufficient"></span>樣本不足
        <span class="dg-dot dg-empty"></span>未作答
      </div>
      ${rows}
    </div>`;
  }

  function causeSection(d) {
    const c = d.causes;
    if (!c) return `<div class="card hc-card">${sectionTitle('錯題類型分布')}${hcNoData('錯因資料取得失敗')}</div>`;
    const total = c.denominator?.officialAttempts || 0;
    const marked = c.denominator?.markedAttempts || 0;
    if (!total || !marked) return `<div class="card hc-card">${sectionTitle('錯題類型分布', '依已標記錯因計算')}${hcNoData(marked === 0 ? '尚無任何已標記錯因的錯題，不顯示空的甜甜圈' : '尚無作答紀錄')}</div>`;
    const palette = ['var(--danger)', 'var(--accent)', '#94A3B8', 'var(--ok)'];
    const segs = (c.causes || []).map((x, i) => ({ label: x.label, count: x.count, color: palette[i % palette.length], advice: x.advice || '' }));
    const lowMarker = marked < 10 || (c.markerRate != null && c.markerRate < 0.5);
    const legend = segs.map(s => `
      <div class="hc-legend-row"><span class="hc-dot" style="background:${s.color}"></span>
        <span class="hc-legend-label">${esc(s.label)}</span><b>${s.count}</b>
        ${s.advice ? `<span class="muted">${esc(s.advice)}</span>` : ''}</div>`).join('');
    return `<div class="card hc-card">
      ${sectionTitle('錯題類型分布', `錯因標記率 ${c.markerRateText || '—'}（${marked}／${total} 筆）`)}
      <div class="hc-cause-wrap">
        ${donutSvg(segs, marked)}
        <div class="hc-cause-legend">${legend}</div>
      </div>
      ${lowMarker ? `<p class="hc-cause-warn">多數錯題尚未標錯因，甜甜圈分布僅代表「已標記」的部分，不宜當全體錯因占比。</p>` : ''}
    </div>`;
  }

  function trendSection(d) {
    const weekly = d.trend?.weekly || { buckets: [] };
    const buckets = weekly.buckets || [];
    if (buckets.length < 3) {
      return `<div class="card hc-card">
        ${sectionTitle('進步趨勢（每週）', `週桶 ${buckets.length} 個`)}
        ${hcNoData(`資料累積中（${buckets.length} 個週桶，需 ≥3 個），尚不足判斷趨勢；不畫假趨勢線。`)}
      </div>`;
    }
    const svg = trendSvg(buckets);
    const recent = buckets.slice(-3).map(b =>
      `<div class="muted">${esc(b.week_start)}：${b.attempts} 筆、${b.correct || 0} 對、${esc(b.accuracyText || '—')}</div>`).join('');
    return `<div class="card hc-card">
      ${sectionTitle('進步趨勢（每週）', `週桶 ${buckets.length} 個；非掌握度快照`)}
      ${svg || hcNoData('每週正確率不足繪製條件')}
      <div class="hc-recent">${recent}</div>
    </div>`;
  }

  function rhythmSection(d) {
    const r = d.rhythm;
    if (!r || !Array.isArray(r.sessions) || !r.sessions.length) {
      return `<div class="card hc-card">
        ${sectionTitle('學習節奏（場次重建）')}
        ${hcNoData('學習節奏端點尚無資料或未提供；完成數場作答後才會重建場次，數值為推估。')}
      </div>`;
    }
    const rhythm = r.rhythm || {};
    const calendar = r.calendar || [];
    const metric = (label, value, sub) =>
      `<div class="hc-metric"><div class="muted">${label}</div><div class="hc-metric-num">${value == null || value === '' ? '—' : esc(String(value))}${EST_TAG}</div><div class="muted">${esc(sub || '')}</div></div>`;
    const sessions = r.sessions.slice(-8).reverse().map(s => `
      <div class="hc-session-row">
        <div><b>${esc(fmtDateTime(s.start_at))}</b> <span class="muted">～${esc(fmtDateTime(s.end_at))}</span></div>
        <div class="hc-session-meta">${s.question_count} 題${EST_TAG}｜${pctText(s.accuracy)}${EST_TAG}｜約 ${s.span_minutes || 0} 分鐘${EST_TAG}</div>
      </div>`).join('');
    return `<div class="card hc-card">
      ${sectionTitle('學習節奏', '依作答時間間隔 ≥20 分鐘重建場次；下列數字為估算')}
      <div class="hc-rhythm-grid">
        ${metric('讀書天數', rhythm.study_days, '有作答紀錄的日曆天')}
        ${metric('連續天數', rhythm.current_streak_days, '截至最近一筆連續天數')}
        ${metric('最長間隔', rhythm.longest_gap_days, '兩個讀書日之間最長空窗（天）')}
        ${metric('場均題數', rhythm.avg_questions_per_session, `${rhythm.total_sessions || 0} 場總平均`)}
      </div>
      <div class="grid grid-2" style="margin-top:14px;align-items:start">
        <div>
          <b>最近節奏分布</b>
          <div class="hc-cal-box">${calendarSvg(calendar) || hcNoData('日曆資料為空')}</div>
          <div class="hc-cal-legend">
            <span class="hc-dot" style="background:#F1EFEB"></span>0
            <span class="hc-dot" style="background:#D6EBE8"></span>1–8
            <span class="hc-dot" style="background:#8FC6BF"></span>9–15
            <span class="hc-dot" style="background:var(--primary)"></span>16+
          </div>
        </div>
        <div>
          <b>最近場次（起訖／題數／正確率／時長）</b>
          <div class="hc-session-list">${sessions}</div>
        </div>
      </div>
    </div>`;
  }

  function blindSection(d) {
    const b = d.blind;
    if (!b) return `<div class="card hc-card">${sectionTitle('知識盲區')}${hcNoData('盲區資料取得失敗')}</div>`;
    const never = b.never_attempted || { count: 0, items: [] };
    const wrong = b.attempted_all_wrong || { count: 0, items: [] };
    const wLabel = w => ({ high: '高權重', medium: '中權重', low: '低權重' }[w] || w || '');
    const neverRows = never.items.length
      ? never.items.slice(0, 12).map(x => `
        <div class="hc-blind-row">
          <button class="link-btn" data-goto="practice" data-param="kp:${esc(x.kpId)}">${esc(x.title)}</button>
          <span class="muted">${esc(subjName(x.subject))}｜${wLabel(x.weight)}｜${x.questionCount || 0} 題</span>
        </div>`).join('')
      : hcNoData('沒有未作答考點');
    const wrongRows = wrong.items.length
      ? wrong.items.slice(0, 12).map(x => `
        <div class="hc-blind-row">
          <button class="link-btn" data-goto="practice" data-param="kp:${esc(x.kpId)}">${esc(x.title)}</button>
          <span class="muted">${x.attempts || 0} 筆全錯｜錯題 ${(x.wrongQuestionIds || []).slice(0, 6).map(esc).join('、') || '—'}</span>
        </div>`).join('')
      : hcNoData('沒有作答但全錯的考點');
    return `<div class="card hc-card">
      ${sectionTitle('知識盲區', `未讀到 ${never.count} 個；讀了但全錯 ${wrong.count} 個`)}
      <div class="grid grid-2">
        <div><b>從未作答（還沒讀到，高權重優先）</b>${neverRows}
          ${never.items.length > 12 ? `<div class="muted">其餘 ${never.items.length - 12} 個未展開。</div>` : ''}</div>
        <div><b>作答但全錯（讀了但不會）</b>${wrongRows}</div>
      </div>
    </div>`;
  }

  function recipeSection(d) {
    const items = d.recipe?.items || [];
    if (!items.length) return `<div class="card hc-card">${sectionTitle('個人補強處方', '0 項有數字依據')}${hcNoData('先完成每日佇列或一場摸底考，再產生可複算的補強動作。')}</div>`;
    return `<div class="card hc-card">
      ${sectionTitle(`個人補強處方（本週 ${items.length} 項）`, '動作與參數直接來自後端建議')}
      <div class="hc-recipe-grid">
        ${items.map(x => `
          <div class="hc-recipe-card">
            <div class="hc-recipe-head"><span class="hc-rank">${x.rank}</span><b>${esc(x.title || '既有佇列動作')}</b></div>
            <p class="muted">${esc(x.reasonText || '')}</p>
            <ul class="hc-evidence">
              ${(x.evidence || []).map(e => `<li><b>${esc(e.label)}</b>：${esc(String(e.value))} <span class="muted">（${esc(e.source)}）</span></li>`).join('')}
            </ul>
            <div class="row spread">
              <span class="muted">建議先做 <b>${x.suggestedCount}</b> 題</span>
              <button class="btn btn-primary btn-sm" data-goto="${esc(x.action?.goto || 'practice')}" data-param="${esc(x.action?.param || '')}">${esc(x.action?.label || '開始')}</button>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
  }

  function limitsSection(d) {
    const fromApi = Array.isArray(d.rhythm?.unsupported) ? d.rhythm.unsupported : [];
    const items = fromApi.length >= 5 ? fromApi : FALLBACK_UNSUPPORTED;
    const fromFallback = fromApi.length < 5;
    return `<div class="card hc-card">
      ${sectionTitle('誠實限制：本版算不出來的五件事', '不宣稱已具備、不補假指標')}
      ${fromFallback ? `<p class="hc-cause-warn">學習節奏端點目前未提供完整限制回報，以下依現有資料欄位逐項說明為何無法計算。</p>` : ''}
      <div class="hc-miss-grid">
        ${items.map(x => `<div class="hc-miss-card"><b>${esc(x.title)}</b><p class="muted">${esc(x.reason || '目前無足夠欄位計算此指標。')}</p></div>`).join('')}
      </div>
    </div>`;
  }

  /* ================= 視圖註冊 ================= */
  V.healthcheck = {
    id: 'healthcheck', label: '學習體檢', icon: '🩺',
    render: async function (view) {
      view.innerHTML = `<div class="card"><div class="section-title">學習體檢載入中…</div><p class="muted">平行彙整作答、錯因、覆蓋與節奏資料；全程唯讀，不寫入任何紀錄。</p></div>`;
      try {
        const d = await collect();
        view.innerHTML = `<div class="hc-stack">
          ${heroSection(d)}
          <div>${radarSection(d)}</div>
          <div>${coverageSection(d)}</div>
          <div>${causeSection(d)}</div>
          <div>${trendSection(d)}</div>
          <div>${rhythmSection(d)}</div>
          <div>${blindSection(d)}</div>
          <div>${recipeSection(d)}</div>
          <div>${limitsSection(d)}</div>
        </div>`;
      } catch (e) {
        view.innerHTML = `<div class="card empty-state"><div class="section-title">學習體檢資料取得失敗</div><p class="muted">${esc(e?.message || '未知錯誤')}；既有刷題、錯題本與模擬考功能不受影響，可稍後重新進入。</p></div>`;
      }
    }
  };
})();
