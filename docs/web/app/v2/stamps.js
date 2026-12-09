/*
 * stamps.js — 講義庫「入境章收集冊」：每個考點畫成一枚入境章，章面切成拼圖，一片＝一節。
 * 純 SVG、無外部圖片；同一個考點每次畫出來都一樣（形狀、旋轉角度由 id 決定）。
 *   TLEStamp.svg(kp, opts)  → 回傳 <svg> 字串
 *     kp:  { id, title, subject, tier, past, sections:[{status:'done'|'doing'|'todo', done_at}] , completed_at }
 *     opts:{ size, uid, fresh: 剛拼上的那一片的 index（0 起算，做動畫用）, label: 給螢幕閱讀器的文字 }
 *   TLEStamp.defs()  → 全頁共用的油墨質感濾鏡（放一次就好）
 */
'use strict';
(function () {
  // 每科一種印泥顏色與章形（形狀＝科目，一眼就分得出來）
  const INK = { practice: '#1F5F6B', law: '#8A2E2A', resources: '#3E5C2C', english: '#26407A', past: '#6A4A2A' };
  const SHAPE = { practice: 'post', law: 'oct', resources: 'sun', english: 'ring', past: 'oval' };
  const ARC = { practice: '領隊執業實務', law: '領隊執業法規', resources: '觀光資源概要', english: '外國語・英語', past: '歷屆試題 111–112' };
  const GLYPH = {
    practice: 'M7 21V4M7 4h10l-2.2 3.5L17 11H7',                                   // 領隊旗
    law: 'M12 4v16M8 20h8M5 8h14M7 8l-3 6.5a3 3 0 0 0 6 0L7 8m10 0l-3 6.5a3 3 0 0 0 6 0L17 8', // 天平
    resources: 'M3 19l6.5-11 4 6.5 2.5-3.5L21 19z',                                 // 山
    english: 'M4 5h16v11H10l-5 4v-4H4z',                                           // 對話框
    past: 'M6 4h12v16H6zM9 8h6M9 12h6M9 16h4'                                       // 試卷
  };

  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f = n => Math.round(n * 10) / 10;

  /* ---------- 章形 ---------- */
  function polygon(n, r, rot) { const pts = []; for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; pts.push(f(100 + r * Math.cos(a)) + ' ' + f(100 + r * Math.sin(a))); } return 'M' + pts.join('L') + 'Z'; }
  function sunburst(n, r1, r2) { const pts = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n; const r = i % 2 ? r1 : r2; pts.push(f(100 + r * Math.cos(a)) + ' ' + f(100 + r * Math.sin(a))); } return 'M' + pts.join('L') + 'Z'; }
  const circle = (r) => `M${100 - r} 100a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const ellipse = (rx, ry) => `M${100 - rx} 100a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  const rrect = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  function shapeOf(kind) {
    switch (kind) {
      case 'post': return { outer: rrect(16, 26, 168, 148, 6), inner: rrect(28, 38, 144, 124, 3), perf: true, textBox: [34, 44, 132, 112] };
      case 'oct': return { outer: polygon(8, 88, Math.PI / 8), inner: polygon(8, 75, Math.PI / 8), textBox: [42, 46, 116, 108] };
      case 'sun': return { outer: sunburst(28, 80, 90), inner: circle(70), textBox: [44, 48, 112, 104] };
      case 'oval': return { outer: ellipse(90, 72), inner: ellipse(78, 60), arcR: [84, 66], textBox: [40, 56, 120, 88] };
      default: return { outer: circle(88), inner: circle(68), arcR: [78, 78], textBox: [46, 50, 108, 100] };
    }
  }

  /* ---------- 拼圖：N 片，逐列平均分配，接縫有凸榫 ---------- */
  // 凸榫形狀（沿邊方向 u 在 -0.5..0.5，法向 v 在 0..1）
  const KNOB = [[-0.5, 0], [-0.3, 0, -0.24, 0.32, -0.34, 0.52], [-0.5, 0.86, -0.24, 1.02, 0, 1.02], [0.24, 1.02, 0.5, 0.86, 0.34, 0.52], [0.24, 0.32, 0.3, 0, 0.5, 0]];
  // 產生一條邊（A→B 直線上，在 knobs 指定的位置加凸榫），回傳 segment 陣列
  function edge(ax, ay, bx, by, knobs) {
    const L = Math.hypot(bx - ax, by - ay); const ux = (bx - ax) / L, uy = (by - ay) / L; const nx = -uy, ny = ux;
    const segs = []; let cur = [ax, ay];
    const P = (t, u, v, K, H, d) => [ax + ux * (t + u * K) + nx * v * H * d, ay + uy * (t + u * K) + ny * v * H * d];
    (knobs || []).slice().sort((a, b) => a.t - b.t).forEach(k => {
      const s = P(k.t, KNOB[0][0], 0, k.K, k.H, k.d);
      segs.push({ c: 'L', p: [cur, s] });
      let prev = s;
      for (let i = 1; i < KNOB.length; i++) {
        const q = KNOB[i]; const c1 = P(k.t, q[0], q[1], k.K, k.H, k.d), c2 = P(k.t, q[2], q[3], k.K, k.H, k.d), e = P(k.t, q[4], q[5], k.K, k.H, k.d);
        segs.push({ c: 'C', p: [prev, c1, c2, e] }); prev = e;
      }
      cur = prev;
    });
    segs.push({ c: 'L', p: [cur, [bx, by]] });
    return segs;
  }
  const rev = segs => segs.slice().reverse().map(s => s.c === 'L' ? { c: 'L', p: [s.p[1], s.p[0]] } : { c: 'C', p: [s.p[3], s.p[2], s.p[1], s.p[0]] });
  function toPath(list) {
    let d = 'M' + f(list[0].p[0][0]) + ' ' + f(list[0].p[0][1]);
    for (const s of list) d += s.c === 'L' ? `L${f(s.p[1][0])} ${f(s.p[1][1])}` : `C${f(s.p[1][0])} ${f(s.p[1][1])} ${f(s.p[2][0])} ${f(s.p[2][1])} ${f(s.p[3][0])} ${f(s.p[3][1])}`;
    return d + 'Z';
  }
  const puzzleCache = {};
  function puzzle(n, seed) {
    const key = n + ':' + seed; if (puzzleCache[key]) return puzzleCache[key];
    const X0 = 8, Y0 = 8, X1 = 192, Y1 = 192;
    const rowsN = n <= 2 ? 1 : n <= 6 ? 2 : n <= 12 ? 3 : 4;
    const counts = []; for (let r = 0; r < rowsN; r++) counts.push(Math.floor(n / rowsN));
    for (let i = 0; i < n % rowsN; i++) counts[Math.floor(rowsN / 2) + (i % 2 ? -1 : 1) * Math.ceil(i / 2)] += 1; // 多出來的放中間列
    const rowH = (Y1 - Y0) / rowsN; const ys = counts.map((c, r) => Y0 + r * rowH);
    const bounds = counts.map(c => { const w = (X1 - X0) / c; return Array.from({ length: c + 1 }, (_, i) => X0 + i * w); });
    let rnd = seed || 1; const coin = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return (rnd >>> 16) & 1 ? 1 : -1; };
    // 橫向接縫：兩列直線分界點聯集出的每一段，夠寬就放一個凸榫
    const hKnobs = [];
    for (let r = 0; r < rowsN - 1; r++) {
      const xs = Array.from(new Set(bounds[r].concat(bounds[r + 1]).map(x => f(x)))).sort((a, b) => a - b);
      const ks = [];
      for (let i = 0; i < xs.length - 1; i++) { const w = xs[i + 1] - xs[i]; if (w > 28) ks.push({ x: (xs[i] + xs[i + 1]) / 2, K: Math.min(w * 0.42, rowH * 0.42), H: Math.min(w * 0.42, rowH * 0.42) * 0.62, d: coin() }); }
      hKnobs.push(ks);
    }
    const vKnob = {}; // `${r}:${i}` → 直向接縫的凸榫
    const pieces = [];
    for (let r = 0; r < rowsN; r++) {
      const y0 = ys[r], y1 = y0 + rowH;
      for (let c = 0; c < counts[r]; c++) {
        const x0 = bounds[r][c], x1 = bounds[r][c + 1];
        const hk = (row, a, b) => (hKnobs[row] || []).filter(k => k.x > a + 1 && k.x < b - 1);
        // 上邊（左→右）：橫向接縫 r-1 的片段；凸榫方向 d>0 代表往下（伸進這一片）
        const top = r === 0 ? edge(x0, y0, x1, y0, []) : edge(x0, y0, x1, y0, hk(r - 1, x0, x1).map(k => ({ t: k.x - x0, K: k.K, H: k.H, d: k.d })));
        const kv = c < counts[r] - 1 ? (vKnob[r + ':' + (c + 1)] = vKnob[r + ':' + (c + 1)] || (() => { const w = x1 - x0; const K = Math.min(w, rowH) * 0.4; return { K, H: K * 0.62, d: coin() }; })()) : null;
        const right = c === counts[r] - 1 ? edge(x1, y0, x1, y1, []) : edge(x1, y0, x1, y1, [{ t: rowH / 2, K: kv.K, H: kv.H, d: kv.d }]);
        const bottom = r === rowsN - 1 ? edge(x0, y1, x1, y1, []) : edge(x0, y1, x1, y1, hk(r, x0, x1).map(k => ({ t: k.x - x0, K: k.K, H: k.H, d: k.d })));
        const kl = c > 0 ? vKnob[r + ':' + c] : null;
        const left = c === 0 ? edge(x0, y0, x0, y1, []) : edge(x0, y0, x0, y1, [{ t: rowH / 2, K: kl.K, H: kl.H, d: kl.d }]);
        pieces.push({ d: toPath(top.concat(right, rev(bottom), rev(left))), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 });
      }
    }
    return (puzzleCache[key] = pieces);
  }

  /* ---------- 章面文字 ---------- */
  function lines(title) {
    let t = String(title || '').replace(/\s+/g, '').replace(/^111–112年歷屆真題・/, '');
    if (t.length > 18) t = t.slice(0, 17) + '…';
    const n = t.length <= 4 ? 1 : t.length <= 10 ? 2 : 3;
    const per = Math.ceil(t.length / n); const out = [];
    for (let i = 0; i < t.length; i += per) out.push(t.slice(i, i + per));
    return out;
  }
  function fmtDate(iso) { const d = new Date(iso); if (isNaN(d)) return ''; return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0'); }

  function art(kp, uid, kind, sh, ink, complete) {
    const subj = kp.past ? 'past' : kp.subject;
    const L = lines(kp.past ? kp.title.replace(/^111–112 年歷屆真題・/, '') : kp.title);
    const [bx, by, bw, bh] = sh.textBox;
    const longest = Math.max(...L.map(x => x.length));
    const glyphY = by + (kind === 'post' ? 4 : 4);
    const stars = kp.tier === 'must_win' ? 3 : kp.tier === 'should_win' ? 2 : 1;
    const textTop = glyphY + 30;
    const bottom = sh.arcR ? by + bh - 14 : by + bh - 22;           // 底下留給日期或星等
    // 字級同時看寬度與高度，長標題不會超出內框、也不會壓到日期
    const fs = Math.min(L.length === 1 ? 26 : L.length === 2 ? 21 : 17, (bw - 6) / Math.max(1, longest) / 1.06, (bottom - textTop) / (L.length * 1.16));
    const lh = fs * 1.16;
    const blockH = L.length * lh;
    const ty0 = textTop + Math.max(0, (bottom - textTop - blockH) / 2) + fs * 0.86;
    let g = '';
    g += `<path d="${sh.outer}" fill="none" stroke="${ink}" stroke-width="${sh.perf ? 4 : 5}" ${sh.perf ? 'stroke-dasharray="1.5 5.2" stroke-linecap="round"' : ''}/>`;
    if (sh.perf) g += `<path d="${rrect(22, 32, 156, 136, 4)}" fill="none" stroke="${ink}" stroke-width="3.2"/>`;
    g += `<path d="${sh.inner}" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
    if (sh.arcR) {
      // 圓章：上緣科目名稱、下緣日期，沿著圓弧排
      const [rt, rb] = sh.arcR; const ry = kind === 'oval' ? 72 - 6 : rt;
      const top = kind === 'oval' ? `M${100 - rt} 100A${rt} ${ry} 0 0 1 ${100 + rt} 100` : `M${100 - rt} 100A${rt} ${rt} 0 0 1 ${100 + rt} 100`;
      const bot = kind === 'oval' ? `M${100 - rb} 100A${rb} ${ry - 4} 0 0 0 ${100 + rb} 100` : `M${100 - rb} 100A${rb} ${rb} 0 0 0 ${100 + rb} 100`;
      g += `<path id="at-${uid}" d="${top}" fill="none"/><path id="ab-${uid}" d="${bot}" fill="none"/>`;
      g += `<text font-size="10.5" font-weight="700" letter-spacing="2.2" fill="${ink}" dy="3.6"><textPath href="#at-${uid}" startOffset="50%" text-anchor="middle">${esc(ARC[subj])}</textPath></text>`;
      if (complete) g += `<text font-size="10.5" font-weight="700" letter-spacing="1.6" fill="${ink}" dy="3.6" class="st-num"><textPath href="#ab-${uid}" startOffset="50%" text-anchor="middle">${esc(fmtDate(kp.completed_at))}</textPath></text>`;
    }
    g += `<g transform="translate(${100 - 15.6} ${glyphY - 2}) scale(1.3)" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${GLYPH[subj]}"/></g>`;
    L.forEach((ln, i) => { g += `<text x="100" y="${f(ty0 + i * lh)}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${ink}" letter-spacing="${L.length === 1 ? 2 : 1}">${esc(ln)}</text>`; });
    const sy = by + bh - 8;
    if (!sh.arcR && complete) g += `<text x="100" y="${sy}" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.4" fill="${ink}" class="st-num">${esc(fmtDate(kp.completed_at))}</text>`;
    else if (!sh.arcR) g += `<text x="100" y="${sy}" text-anchor="middle" font-size="11" fill="${ink}" letter-spacing="3">${'★'.repeat(stars)}</text>`;
    else g += `<text x="100" y="${f(by + bh + (kind === 'oval' ? 2 : -2))}" text-anchor="middle" font-size="9.5" fill="${ink}" letter-spacing="3">${'★'.repeat(stars)}</text>`;
    return g;
  }

  function svg(kp, opts) {
    opts = opts || {};
    const subj = kp.past ? 'past' : kp.subject;
    const kind = SHAPE[subj] || 'ring'; const sh = shapeOf(kind); const ink = INK[subj] || '#26407A';
    const secs = kp.sections || []; const n = Math.max(1, secs.length);
    const doneN = secs.filter(s => s.status === 'done').length;
    const complete = !opts.asPartial && secs.length > 0 && doneN === secs.length;
    const uid = (opts.uid || 's') + '-' + (hash(kp.id) % 1e6);
    const pieces = puzzle(n, hash(kp.id));
    const rot = complete ? ((hash(kp.id + 'r') % 13) - 6) : 0;
    const label = opts.label || `${kp.title}：已拼上 ${doneN} / ${secs.length} 片${complete ? '，已集滿' : ''}`;
    let out = `<svg class="stamp ${complete ? 'complete' : doneN ? 'partial' : 'empty'}" viewBox="0 0 200 200" role="img" aria-label="${esc(label)}"${opts.size ? ` width="${opts.size}" height="${opts.size}"` : ''}>`;
    out += `<defs><clipPath id="cl-${uid}"><path d="${sh.outer}"/></clipPath>`;
    pieces.forEach((p, i) => { out += `<clipPath id="pc-${uid}-${i}"><path d="${p.d}"/></clipPath>`; });
    out += `<g id="art-${uid}">${art(kp, uid, kind, sh, ink, complete)}</g></defs>`;
    out += `<g class="st-body" style="--rot:${rot}deg">`;
    // 剪影：還沒拼上的地方只看得到淡淡的章形
    out += `<g class="st-ghost"><path d="${sh.outer}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 4"/></g>`;
    out += `<g class="st-ink" filter="url(#tle-ink)">`;
    pieces.forEach((p, i) => {
      const st = (secs[i] && secs[i].status) || 'todo';
      if (st !== 'done') return;
      out += `<g class="st-pc${opts.fresh === i ? ' fresh' : ''}" style="--dx:${f((p.cx - 100) * 0.5)}px;--dy:${f((p.cy - 100) * 0.5 + 18)}px" clip-path="url(#pc-${uid}-${i})"><use href="#art-${uid}"/></g>`;
    });
    out += `</g>`;
    if (!complete) {
      // 接縫：還沒拼上的那一片畫虛線，目前在讀的那一片用進度色
      out += `<g class="st-seams" clip-path="url(#cl-${uid})">`;
      pieces.forEach((p, i) => {
        const st = (secs[i] && secs[i].status) || 'todo';
        out += `<path d="${p.d}" class="seam ${st}" fill="${st === 'done' ? 'none' : 'currentColor'}" fill-opacity="${st === 'done' ? 0 : 0.035}"/>`;
      });
      out += `</g>`;
    }
    out += `</g></svg>`;
    return out;
  }

  function defs() {
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
      <filter id="tle-ink" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="11" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.4 0 0 0 1.95" result="speck"/>
        <feComposite in="SourceGraphic" in2="speck" operator="in" result="inked"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="1" seed="4" result="warp"/>
        <feDisplacementMap in="inked" in2="warp" scale="2.6" xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs></svg>`;
  }

  window.TLEStamp = { svg, defs, INK, fmtDate };
})();
