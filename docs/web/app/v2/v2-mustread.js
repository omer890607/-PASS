/*
 * v2-mustread.js — 領隊考試通：開始前必讀（11-27）
 * 近五年（111–115）反覆考的重點，讀熟可以先打底；分數還是要靠後面的練習與模擬考。
 * 內容唯讀（data/must_read_v1.json，由 _dev\must_read 建置，每條都對過原題的官方答案）；
 * 只把「哪一部分讀完了」記在紀錄目錄 must_read.json。不碰作答、排程、能力分與預估分數。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const T = V2.T;
  const api = (...a) => V2.api(...a);
  const esc = V2.esc;
  const vtSwap = (...a) => V2.vtSwap(...a);

  /* ---------- 首頁卡片：沒讀完時放在今日路徑上方；全部讀完後縮成一行 ---------- */
  function mustReadCard(mr) {
    if (!mr || !(mr.subjects || []).length) return '';
    if (mr.done) {
      return `<section class="g-card tight mr-done" aria-label="開始前必讀"><span><b>開始前必讀</b>已讀完 ${mr.sections_read} 個部分，忘了可以再翻。</span>
        <span class="mr-done-acts">${mr.subjects.map(s => `<button type="button" class="v2-btn" data-mr="${esc(s.id)}">${esc(s.title)}</button>`).join('')}</span></section>`;
    }
    const subs = mr.subjects.map(s => {
      const n = s.sections.length || 1;
      return `<button type="button" class="mr-sub" data-mr="${esc(s.id)}" aria-label="${esc(s.title)}，${s.items} ${esc(s.unit || '條')}，已讀完 ${s.sections_read} / ${n} 部分">
        <b>${esc(s.title)}</b><span class="mr-meta">${s.items} ${esc(s.unit || '條')}・約 ${s.minutes} 分鐘${s.audio ? `・口播 ${s.audio} 集` : ''}</span>
        <span class="mr-prog" aria-hidden="true"><i style="--p:${(s.sections_read / n).toFixed(3)}"></i></span>
        <small>${s.sections_read} / ${n} 部分讀完</small></button>`;
    }).join('');
    const ALL = { law: '法規', practice: '實務', english: '英語', resources: '觀光資源' };
    const have = new Set(mr.subjects.map(x => x.id));
    const soon = Object.keys(ALL).filter(k => !have.has(k)).map(k => ALL[k]).join('、');
    return `<section class="g-card mr-card" aria-labelledby="mrT">
      <div class="mr-head"><span class="v2-label">開始前必讀</span><h2 id="mrT" class="v2-h2">先把近五年反覆考的重點讀熟</h2>
        <p class="v2-sub">讀熟可以先打底；分數還是要靠後面的練習和模擬考。</p>
        ${mr.subjects.some(s => s.audio) ? `<span class="mr-nr-hint">${V2.SAY_ICON ? V2.SAY_ICON.replace('<svg', '<svg width="16" height="16"') : ''}每一科最上面有口播，開車、通勤也能用聽的。</span>` : ''}</div>
      <div class="mr-subs">${subs}${soon ? `<span class="mr-soon">${soon}陸續加入</span>` : ''}</div>
    </section>`;
  }
  function wireMustReadCard(root) {
    root.querySelectorAll('[data-mr]').forEach(b => { b.onclick = () => T.goto('v2-mustread', b.dataset.mr); });
  }

  /* ---------- 閱讀頁 ---------- */
  async function renderMustRead(root, param) {
    const sid = (param && typeof param === 'object' ? param.id : param) || 'law';
    const toNr = !!(param && typeof param === 'object' && param.nr); // 12-09 從講義庫「口播」進來：捲到口播
    root.innerHTML = `<div class="v2-skel narrow" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    let d;
    try { d = await api('GET', '/api/must-read/' + encodeURIComponent(sid)); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">載入失敗：${esc(e.message)}</div></div>`; return; }
    if (!d || !d.found) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">這一科的必讀還在準備中。</div></div>`; return; }
    const s = d.subject;
    let no = 0;
    const secHtml = s.sections.map(sec => {
      const voc = sec.kind === 'vocab';
      const items = sec.items.map(it => {
        no++;
        if (voc) return `<li class="mr-voc${(it.years || []).length >= 2 ? ' multi' : ''}"><span class="mr-term" lang="en">${esc(it.term || it.text)}</span><span class="mr-mean">${esc(it.mean || '')}</span><span class="mr-ys">${(it.years || []).map(y => `<span class="mr-yr num">${y}</span>`).join('')}</span></li>`;
        return `<li class="mr-it"><span class="mr-no num">${no}</span><div>
          <p class="mr-tx">${esc(it.text)}</p>
          ${it.ex ? `<div class="mr-ex"><b>算算看</b>${esc(it.ex)}</div>` : ''}
          ${it.changed ? `<div class="mr-ch"><b>規定已修正</b>${esc(it.changed)}</div>` : ''}
          ${it.note ? `<div class="mr-nt">${esc(it.note)}</div>` : ''}
          <div class="mr-ys"><span class="v2-label">考過</span>${(it.years || []).map(y => `<span class="mr-yr num">${y}</span>`).join('')}<span class="mr-cnt">${(it.qids || []).length} 題</span></div>
        </div></li>`;
      }).join('');
      const qn = sec.items.reduce((a, it) => a + (it.qids || []).length, 0);
      return `<section class="g-card read mr-sec" id="mr-${esc(sec.id)}" aria-labelledby="mrh-${esc(sec.id)}">
        <div class="mr-sh"><h2 class="v2-h2" id="mrh-${esc(sec.id)}">${esc(sec.title)}</h2><span class="v2-sub">${sec.items.length} ${voc ? '個字詞' : '條'}・${qn} 題</span></div>
        <ol class="mr-list${voc ? ' voc' : ''}">${items}</ol>${voc ? '<p class="v2-sub">年份兩個以上的字詞，代表不同年份都考過。</p>' : ''}
        <details class="fold"><summary>依據（${(sec.basis || []).length}）</summary><div>${(sec.basis || []).map(b => `<p><a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.label)}</a></p>`).join('')}</div></details>
        <div class="q-foot"><span class="v2-sub mr-when">${sec.read_at ? '已讀完' : ''}</span>
          <button type="button" class="v2-btn ${sec.read_at ? '' : 'go'}" data-mark="${esc(sec.id)}" aria-pressed="${sec.read_at ? 'true' : 'false'}">${sec.read_at ? '標回沒讀完' : '這部分讀完了'}</button></div>
      </section>`;
    }).join('');
    const readN = s.sections.filter(x => x.read_at).length;
    const hasEx = s.sections.some(x => x.items.some(it => it.ex));
    root.innerHTML = `<div class="v2-wrap narrow">
      <div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">開始前必讀・已讀完 ${readN} / ${s.sections.length} 部分</div><b style="font-size:18px">${esc(s.title)}</b></div>
        <button type="button" class="x-btn" id="mrBack" aria-label="回首頁">${V2.I && V2.I.x ? V2.I.x : '×'}</button></div>
        <nav class="mr-nav" aria-label="${esc(s.title)}的部分">${s.sections.map(x => `<a href="#mr-${esc(x.id)}" class="${x.read_at ? 'ok' : ''}">${esc(x.title)}</a>`).join('')}</nav></div>
      <section class="g-card o-card mr-hero">${s.hero ? `
        <div><span class="v2-label">${esc(s.hero.label)}</span><div class="mr-big num">${esc(s.hero.big)}</div><p>${esc(s.hero.line)}</p></div>
        <div class="mr-how"><b>怎麼讀</b><p>${esc(s.hero.how || '')}</p></div>` : `
        <div><span class="v2-label">近五年（111–115）${esc(s.title.replace(/^領隊/, ''))} ${s.total} 題中</span>
          <div class="mr-big num">${s.covered} 題</div><p>可以直接用這份必讀答出，平均每年約 <b class="num">${s.avg_points}</b> 分。</p></div>
        <div class="mr-how"><b>怎麼讀</b><p>${hasEx ? '每條先記住裡面的數字，再看「算算看」的例題。' : '每條先記住處理原則和裡面的數字，想像自己在帶團時會怎麼做。'}標「規定已修正」的條目，會照實寫出當年考題的官方答案，也寫出現在改成什麼。</p></div>`}
      </section>
      <section class="g-card nr-card" id="nrCard" aria-labelledby="nrT" hidden></section>
      ${secHtml}
      <p class="disclaim">${esc(d.note || '')} ${s.hero ? '字詞與中文取自各題考點速懂（已對過官方答案）；「約幾成」是用字形比對的概估。' : '統計方式：111–115 年逐題對照這份必讀，能直接選出官方答案的才算；規定已修正的舊題不算。'}</p>
    </div>`;
    root.querySelector('#mrBack').onclick = () => T.goto('dashboard');
    renderNarration(root.querySelector('#nrCard'), s.id).then(() => { const nb = root.querySelector('#nrCard'); if (toNr && nb && !nb.hidden) nb.scrollIntoView({ behavior: V2.reducedMotion && V2.reducedMotion() ? 'auto' : 'smooth', block: 'start' }); });
    root.querySelectorAll('.mr-nav a').forEach(a => { a.onclick = e => { e.preventDefault(); const t = root.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: V2.reducedMotion && V2.reducedMotion() ? 'auto' : 'smooth', block: 'start' }); }; });
    root.querySelectorAll('[data-mark]').forEach(b => { b.onclick = async () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      try {
        const r = await api('POST', '/api/must-read/mark', { subject: s.id, section: b.dataset.mark, read: on });
        if (on) T.toast(r && r.done ? '開始前必讀全部讀完了，接下來照今日路徑走就好' : '記下來了');
        const y = window.scrollY;
        await renderMustRead(root, sid);
        window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) { T.toast(e.message, 'err'); }
    }; });
  }

  /* ---------- 12-09 口播：開車也能聽（app/audio/narration/*.mp3）----------
   * 播放器放在模組層，離開這一頁也會繼續播；Windows 媒體鍵／耳機按鍵可以暫停、下一集（Media Session）。
   * 只在 localStorage 記「每集聽到哪裡、聽完沒、播放速度」，不碰作答、排程、能力分與預估分數。 */
  const NR = { audio: null, eps: [], subj: null, idx: -1, box: null, lastSave: 0, subs: new Set() };
  const LS_POS = 'tle_nr_pos', LS_DONE = 'tle_nr_done', LS_RATE = 'tle_nr_rate', LS_LAST = 'tle_nr_last';
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 存不了就算了 */ } };
  const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const cur = () => NR.eps[NR.idx] || null;
  // 12-10 換播放清單（某一科 ↔ 講義口播頁的全部集數）：正在播的那集對到新清單的位置，不重播
  function nrUse(list, key) {
    if (NR.subj === key && NR.eps.length === list.length) return;
    const c = cur();
    NR.eps = list; NR.subj = key; NR.idx = c ? list.findIndex(x => x.id === c.id) : -1;
    if (NR.idx < 0 && NR.audio && !NR.audio.paused) NR.audio.pause();
  }
  function nrAudio() {
    if (NR.audio) return NR.audio;
    // 一個普通的 <audio>，掛在 body 上（不在會被換掉的頁面區塊裡）：換頁、縮到背景、手機鎖螢幕都能繼續播
    const a = NR.audio = document.createElement('audio');
    a.preload = 'metadata'; a.hidden = true; a.setAttribute('playsinline', ''); a.id = 'nrAudio';
    document.body.appendChild(a);
    a.addEventListener('timeupdate', () => {
      const e = cur(); if (!e) return;
      const now = Date.now();
      if (now - NR.lastSave > 3000) { NR.lastSave = now; const p = lsGet(LS_POS, {}); p[e.id] = a.currentTime; lsSet(LS_POS, p); }
      if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && isFinite(a.duration) && a.duration > 0) {
        try { navigator.mediaSession.setPositionState({ duration: a.duration, playbackRate: a.playbackRate, position: Math.min(a.currentTime, a.duration) }); } catch (x) { /* 略過 */ }
      }
      nrSync(true);
    });
    a.addEventListener('play', () => nrSync()); a.addEventListener('pause', () => { const e = cur(); if (e) { const p = lsGet(LS_POS, {}); p[e.id] = a.currentTime; lsSet(LS_POS, p); } nrSync(); });
    a.addEventListener('loadedmetadata', () => nrSync());
    a.addEventListener('ended', () => {
      const e = cur(); if (!e) return;
      const d = lsGet(LS_DONE, {}); d[e.id] = new Date().toISOString(); lsSet(LS_DONE, d);
      const p = lsGet(LS_POS, {}); delete p[e.id]; lsSet(LS_POS, p);
      if (NR.idx + 1 < NR.eps.length) nrPlay(NR.idx + 1); else nrSync();
    });
    a.addEventListener('error', () => { if (T && T.toast) T.toast('這一集的音檔讀不到，請重新安裝或更新後再試', 'err'); nrSync(); });
    if ('mediaSession' in navigator) {
      const ms = navigator.mediaSession;
      try {
        ms.setActionHandler('play', () => a.play());
        ms.setActionHandler('pause', () => a.pause());
        ms.setActionHandler('seekbackward', () => nrSkip(-15));
        ms.setActionHandler('seekforward', () => nrSkip(15));
        try { ms.setActionHandler('seekto', d => { if (d && typeof d.seekTime === 'number') { a.currentTime = d.seekTime; nrSync(); } }); } catch (x) { /* 不支援 seekto */ }
        ms.setActionHandler('previoustrack', () => { if (NR.idx > 0) nrPlay(NR.idx - 1); else a.currentTime = 0; });
        ms.setActionHandler('nexttrack', () => { if (NR.idx + 1 < NR.eps.length) nrPlay(NR.idx + 1); });
      } catch (e) { /* 舊版瀏覽器沒有某些動作 */ }
    }
    return a;
  }
  function nrPlay(i) {
    const e = NR.eps[i]; if (!e) return;
    const a = nrAudio();
    lsSet(LS_LAST, e.id);
    if (NR.idx !== i || !a.src || a.src.indexOf(e.src) < 0) {
      NR.idx = i; a.src = e.src;
      const pos = lsGet(LS_POS, {})[e.id] || 0;
      const seekTo = () => { if (pos > 10 && (!a.duration || pos < a.duration - 15)) a.currentTime = pos; };
      if (a.readyState >= 1) seekTo(); else a.addEventListener('loadedmetadata', seekTo, { once: true });
      if ('mediaSession' in navigator && window.MediaMetadata) {
        try { navigator.mediaSession.metadata = new MediaMetadata({ title: `${e.subject_title || ''} 第 ${e.n} 集：${e.title}`, artist: '考必過', album: '開始前必讀', artwork: [{ src: '/app/brand/icon-180.png', sizes: '180x180', type: 'image/png' }] }); } catch (x) { /* 不支援就略過 */ }
      }
    }
    a.playbackRate = lsGet(LS_RATE, 1);
    const pr = a.play(); if (pr && pr.catch) pr.catch(() => nrSync());
    nrSync();
  }
  function nrSkip(d) { const a = NR.audio; if (!a || !cur()) return; a.currentTime = Math.max(0, Math.min((a.duration || 0) - 0.5, a.currentTime + d)); nrSync(); }
  function nrSync(light) {
    NR.subs.forEach(fn => { try { fn(light); } catch (x) { /* 畫面已換掉 */ } });
    const box = NR.box; if (!box || !box.isConnected) return;
    const a = NR.audio, e = cur(), mine = !!(e && e.subject === box._subj);
    const playing = !!(a && mine && !a.paused && !a.ended);
    const t = a && mine ? a.currentTime : 0, dur = a && mine && isFinite(a.duration) ? a.duration : (e && mine ? e.sec : 0);
    const bar = box.querySelector('.nr-player');
    if (bar) {
      bar.hidden = !mine;
      const seek = bar.querySelector('#nrSeek');
      if (seek && !seek.matches(':active')) { seek.max = String(Math.max(1, Math.round(dur))); seek.value = String(Math.round(t)); seek.style.setProperty('--p', dur ? (t / dur).toFixed(4) : 0); }
      const tm = bar.querySelector('#nrTime'); if (tm) tm.textContent = `${fmt(t)} / ${fmt(dur)}`;
      const pb = bar.querySelector('#nrPlay'); if (pb) { pb.textContent = playing ? '暫停' : '播放'; pb.setAttribute('aria-label', playing ? '暫停' : '播放'); }
      const now = bar.querySelector('.nr-now'); if (now && e && mine) now.textContent = `第 ${e.n} 集：${e.title}`;
    }
    if (light) return;
    const done = lsGet(LS_DONE, {}), pos = lsGet(LS_POS, {});
    box.querySelectorAll('[data-nr]').forEach(b => {
      const i = Number(b.dataset.nr), x = (box._eps || NR.eps)[i], on = mine && x && x.id === e.id;
      if (!x) return;
      b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'true' : 'false');
      const st = b.querySelector('.nr-st');
      if (st) st.textContent = on ? (playing ? '播放中' : '已暫停') : done[x.id] ? '✓ 聽完了' : pos[x.id] > 10 ? `聽到 ${fmt(pos[x.id])}` : '播放';
    });
    box.querySelectorAll('[data-rate]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.rate) === lsGet(LS_RATE, 1))));
  }
  async function renderNarration(box, subj) {
    if (!box) return;
    let d; try { d = await api('GET', '/api/narration'); } catch (e) { return; }
    const eps = ((d && d.episodes) || []).filter(e => e.subject === subj).sort((a, b) => a.n - b.n);
    if (!eps.length || !box.isConnected) return;
    // 同一科就沿用正在播的清單（離開再回來，播放不中斷）
    if (!(NR.audio && !NR.audio.paused)) nrUse(eps, subj);
    const list = eps;
    box.hidden = false; NR.box = box; box._eps = list; box._subj = subj;
    box.innerHTML = `<div class="nr-head"><div><span class="v2-label">口播・開車、通勤也能聽</span><h2 id="nrT" class="v2-h2">用聽的把這一科的重點記住</h2>
        <p class="v2-sub">兩位主持人一問一答、每段一個口訣，內容和下面的必讀一致。一集聽完會自動接下一集。</p></div></div>
      <ol class="nr-list">${list.map((e, i) => `<li><button type="button" class="nr-ep" data-nr="${i}">
        <span class="nr-n num">${e.n}</span><span class="nr-tx"><b>${esc(e.title)}</b><small>${esc(e.covers || '')}・約 ${Math.max(1, Math.round((e.sec || 0) / 60))} 分鐘</small></span>
        <span class="nr-st">播放</span></button></li>`).join('')}</ol>
      <div class="nr-player" hidden>
        <div class="nr-now" aria-live="polite"></div>
        <input type="range" id="nrSeek" class="nr-seek" min="0" max="1" step="1" value="0" aria-label="播放進度">
        <div class="nr-ctl">
          <button type="button" class="v2-btn" id="nrBack" aria-label="倒退 15 秒">−15 秒</button>
          <button type="button" class="v2-btn go" id="nrPlay">播放</button>
          <button type="button" class="v2-btn" id="nrFwd" aria-label="快轉 15 秒">+15 秒</button>
          <span class="nr-time num" id="nrTime">0:00 / 0:00</span>
          <span class="nr-rate" role="group" aria-label="播放速度">${[1, 1.25, 1.5].map(r => `<button type="button" class="nr-r" data-rate="${r}" aria-pressed="false">${r}×</button>`).join('')}</span>
        </div>
      </div>
      <p class="disclaim">口訣是幫助記憶的說法，不是法條原文；有出入時以必讀內容和官方答案為準。</p>`;
    box.querySelectorAll('[data-nr]').forEach(b => { b.onclick = () => {
      const i = Number(b.dataset.nr);
      nrUse(eps, subj);
      if (i === NR.idx && NR.audio && !NR.audio.paused) NR.audio.pause(); else nrPlay(i);
    }; });
    box.querySelector('#nrPlay').onclick = () => { const a = NR.audio; nrUse(eps, subj); if (!a || !cur()) return nrPlay(0); if (a.paused) nrPlay(NR.idx); else a.pause(); };
    box.querySelector('#nrBack').onclick = () => nrSkip(-15);
    box.querySelector('#nrFwd').onclick = () => nrSkip(15);
    const seek = box.querySelector('#nrSeek');
    seek.oninput = () => { const tm = box.querySelector('#nrTime'); const a = NR.audio; if (tm && a) tm.textContent = `${fmt(Number(seek.value))} / ${fmt(a.duration)}`; seek.style.setProperty('--p', a && a.duration ? (Number(seek.value) / a.duration).toFixed(4) : 0); };
    seek.onchange = () => { const a = NR.audio; if (a && cur()) a.currentTime = Number(seek.value); };
    box.querySelectorAll('[data-rate]').forEach(b => { b.onclick = () => { const r = Number(b.dataset.rate); lsSet(LS_RATE, r); if (NR.audio) NR.audio.playbackRate = r; nrSync(); }; });
    nrSync();
  }

  /* ---------- 12-10 講義口播（手機首頁「講義口播」卡點進來）----------
   * 像聽音樂：每集一張卡，上面是名字；正在播的那張展開成播放器（進度、倒退／快轉 15 秒、速度）。
   * 點卡片本身會從下面彈出這一集的重點和口訣（資料在 manifest.json 每集的 notes，由口播那邊維護）。
   * 用同一個播放器（NR），換頁、鎖螢幕都繼續播；不碰作答、排程與分數。
   * omer 12-10：口播不分季，所有集數都在這一個入口（照科目分組，上面有科目快捷鍵）。 */
  const SUBJ_ORDER = ['law', 'practice', 'resources', 'english', 'japanese'];
  const RATES = [1, 1.25, 1.5];
  const AU = { eps: [], subjects: [] };
  async function auLoad() {
    const d = await api('GET', '/api/narration');
    const all = ((d && d.episodes) || []).slice();
    const subjects = [];
    all.forEach(e => { if (!subjects.find(x => x.id === e.subject)) subjects.push({ id: e.subject, title: e.subject_title || e.subject }); });
    subjects.sort((a, b) => (SUBJ_ORDER.indexOf(a.id) + 99) % 99 - (SUBJ_ORDER.indexOf(b.id) + 99) % 99);
    AU.subjects = subjects;
    AU.eps = subjects.flatMap(sj => all.filter(e => e.subject === sj.id).sort((a, b) => a.n - b.n));
    return AU;
  }
  const mins = sec => Math.max(1, Math.round((sec || 0) / 60));
  const auPlaying = () => !!(NR.audio && cur() && !NR.audio.paused && !NR.audio.ended);
  function auToggle(id) {
    nrUse(AU.eps, '*');
    const i = AU.eps.findIndex(x => x.id === id);
    if (i < 0) return;
    if (i === NR.idx && auPlaying()) NR.audio.pause(); else nrPlay(i);
  }
  function auStatus(e) {
    const pos = lsGet(LS_POS, {})[e.id], done = lsGet(LS_DONE, {})[e.id];
    if (done) return '聽完了';
    if (pos > 10) return `聽到 ${fmt(pos)}`;
    return `${mins(e.sec)} 分鐘`;
  }
  async function renderAudio(root) {
    try { await auLoad(); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card"><p>載入失敗：${esc(e.message)}</p></div></div>`; return; }
    const I = V2.I || {};
    const total = AU.eps.reduce((a, e) => a + (e.sec || 0), 0);
    const art = e => `<span class="au-art s-${esc(e.subject)}" aria-hidden="true"><b class="num">${e.n}</b></span>`;
    const card = e => `<li class="au-ep" data-id="${esc(e.id)}">
        <button type="button" class="au-main" data-open="${esc(e.id)}" aria-label="${esc(e.title)}：看重點和口訣">
          ${art(e)}<span class="au-tx"><b>${esc(e.title)}</b><small class="au-st">${esc(auStatus(e))}</small></span>
        </button>
        <button type="button" class="au-pp" data-pp="${esc(e.id)}" aria-label="播放 ${esc(e.title)}">${I.play || '▶'}</button>
        <div class="au-ctl" hidden>
          <input type="range" class="au-seek" min="0" max="1" step="1" value="0" aria-label="${esc(e.title)} 播放進度">
          <div class="au-times num"><span class="au-t">0:00</span><span class="au-d">${fmt(e.sec)}</span></div>
          <div class="au-btns">
            <button type="button" class="au-rate" aria-label="播放速度">1×</button>
            <button type="button" class="au-ic" data-skip="-15" aria-label="倒退 15 秒">${I.back15 || '−15'}</button>
            <button type="button" class="au-big" data-pp="${esc(e.id)}" aria-label="暫停">${I.pause || 'Ⅱ'}</button>
            <button type="button" class="au-ic" data-skip="15" aria-label="快轉 15 秒">${I.fwd15 || '+15'}</button>
            <button type="button" class="au-rate au-info" data-open="${esc(e.id)}" aria-label="看這一集的重點和口訣">重點</button>
          </div>
        </div>
      </li>`;
    root.innerHTML = `<div class="v2-wrap au">
      <div class="v2-head m-back au-head">
        <button type="button" class="m-icon-btn" id="auBack" aria-label="回今天">${(I.chev || '‹').replace('<svg', '<svg style="transform:scaleX(-1)"')}</button>
        <div><h1 class="v2-h1">講義口播</h1><p class="au-sum">${AU.eps.length} 集・約 ${mins(total)} 分鐘・點卡片看重點口訣</p></div>
      </div>
      ${AU.subjects.length > 1 ? `<nav class="au-jump" aria-label="跳到科目">${AU.subjects.map(sj => `<button type="button" data-jump="${esc(sj.id)}">${esc(String(sj.title).replace(/^領隊/, ''))}</button>`).join('')}</nav>` : ''}
      ${AU.subjects.map(sj => {
        const list = AU.eps.filter(e => e.subject === sj.id);
        return `<section class="au-grp" id="au-${esc(sj.id)}" aria-label="${esc(sj.title)}"><h2 class="au-h">${esc(sj.title)}<small>${list.length} 集</small></h2><ol class="au-list">${list.map(card).join('')}</ol></section>`;
      }).join('')}
      <p class="disclaim">口訣是幫助記憶的自編說法，不是法條原文；有出入時以必讀內容和官方答案為準。</p>
    </div>`;
    const wrap = root.querySelector('.au');
    root.querySelector('#auBack').onclick = () => T.goto('dashboard');
    wrap.addEventListener('click', ev => {
      const jp = ev.target.closest('[data-jump]');
      if (jp) { const g = wrap.querySelector('#au-' + CSS.escape(jp.dataset.jump)); if (g) g.scrollIntoView({ behavior: V2.reducedMotion() ? 'auto' : 'smooth', block: 'start' }); return; }
      const pp = ev.target.closest('[data-pp]'); if (pp) return auToggle(pp.dataset.pp);
      const op = ev.target.closest('[data-open]'); if (op) return openNotes(op.dataset.open, op.closest('.au-ep'));
      const sk = ev.target.closest('[data-skip]'); if (sk) return nrSkip(Number(sk.dataset.skip));
      const rt = ev.target.closest('.au-rate');
      if (rt) { const r = lsGet(LS_RATE, 1); const nx = RATES[(RATES.indexOf(r) + 1) % RATES.length]; lsSet(LS_RATE, nx); if (NR.audio) NR.audio.playbackRate = nx; return auSync(); }
    });
    wrap.querySelectorAll('.au-seek').forEach(sk => {
      sk.oninput = () => { const li = sk.closest('.au-ep'); const t = li.querySelector('.au-t'); if (t) t.textContent = fmt(Number(sk.value)); sk.style.setProperty('--p', sk.max > 0 ? (Number(sk.value) / Number(sk.max)).toFixed(4) : 0); };
      sk.onchange = () => { if (NR.audio && cur()) { NR.audio.currentTime = Number(sk.value); nrSync(); } };
    });
    let openId = null;
    function auSync(light) {
      if (!wrap.isConnected) { NR.subs.delete(auSync); return; }
      const e = cur(), a = NR.audio, playing = auPlaying();
      const id = e ? e.id : null;
      if (!light || id !== openId) {
        openId = id;
        wrap.querySelectorAll('.au-ep').forEach(li => {
          const on = li.dataset.id === id;
          li.classList.toggle('on', on);
          const ctl = li.querySelector('.au-ctl'); if (ctl) ctl.hidden = !on;
          const st = li.querySelector('.au-st'); const x = AU.eps.find(y => y.id === li.dataset.id);
          if (st && x && !on) st.textContent = auStatus(x);
        });
      }
      wrap.querySelectorAll('.au-ep').forEach(li => {
        const on = li.dataset.id === id;
        li.classList.toggle('playing', on && playing);
        const pp = li.querySelector('.au-pp');
        if (pp) { pp.innerHTML = on && playing ? (I.pause || 'Ⅱ') : (I.play || '▶'); pp.setAttribute('aria-label', `${on && playing ? '暫停' : '播放'} ${li.querySelector('.au-tx b').textContent}`); }
      });
      const li = id && wrap.querySelector(`.au-ep[data-id="${CSS.escape(id)}"]`);
      if (!li || !a) return;
      const dur = isFinite(a.duration) && a.duration > 0 ? a.duration : (e.sec || 0);
      const big = li.querySelector('.au-big'); if (big) { big.innerHTML = playing ? (I.pause || 'Ⅱ') : (I.play || '▶'); big.setAttribute('aria-label', playing ? '暫停' : '播放'); }
      const sk = li.querySelector('.au-seek');
      if (sk && !sk.matches(':active')) { sk.max = String(Math.max(1, Math.round(dur))); sk.value = String(Math.round(a.currentTime)); sk.style.setProperty('--p', dur ? (a.currentTime / dur).toFixed(4) : 0); }
      const t = li.querySelector('.au-t'); if (t && !(sk && sk.matches(':active'))) t.textContent = fmt(a.currentTime);
      const dd = li.querySelector('.au-d'); if (dd) dd.textContent = '-' + fmt(Math.max(0, dur - a.currentTime));
      const st = li.querySelector('.au-st'); if (st) st.textContent = playing ? '播放中' : '已暫停';
      const rt = li.querySelector('.au-rate'); if (rt) rt.textContent = lsGet(LS_RATE, 1) + '×';
      syncSheet();
    }
    NR.subs.add(auSync);
    auSync();
  }

  // 底部彈出：這一集的重點和口訣
  let sheetId = null;
  function syncSheet() {
    const sh = document.getElementById('auSheet'); if (!sh || !sheetId) return;
    const I = V2.I || {};
    const on = cur() && cur().id === sheetId && auPlaying();
    const b = sh.querySelector('.au-sh-play');
    if (b && b.dataset.on !== String(on)) { b.dataset.on = String(on); b.innerHTML = `${on ? (I.pause || 'Ⅱ') : (I.play || '▶')}<span>${on ? '暫停' : (lsGet(LS_POS, {})[sheetId] > 10 ? '繼續聽這一集' : '播放這一集')}</span>`; }
  }
  function openNotes(id, fromEl) {
    const e = AU.eps.find(x => x.id === id); if (!e) return;
    const I = V2.I || {};
    closeNotes(true);
    sheetId = id;
    const notes = Array.isArray(e.notes) ? e.notes.filter(n => n && (n.point || n.mnemonic)) : [];
    const bg = document.createElement('div'); bg.className = 'au-bg'; bg.id = 'auBg';
    const sh = document.createElement('section');
    sh.className = 'au-sheet'; sh.id = 'auSheet';
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', 'auShT');
    sh.innerHTML = `<div class="au-grab" aria-hidden="true"></div>
      <header class="au-sh-h"><span class="au-art s-${esc(e.subject)}" aria-hidden="true"><b class="num">${e.n}</b></span>
        <div><small>${esc(e.subject_title || '')}・第 ${e.n} 集・${mins(e.sec)} 分鐘</small><h2 id="auShT">${esc(e.title)}</h2></div>
        <button type="button" class="m-icon-btn au-x" aria-label="關閉">${I.x || '×'}</button></header>
      <button type="button" class="v2-btn go au-sh-play" data-on=""></button>
      <div class="au-sh-b">
        ${notes.length ? `<ol class="au-notes">${notes.map(n => `<li>${n.point ? `<p>${esc(n.point)}</p>` : ''}${n.mnemonic ? `<p class="au-mn"><em>口訣</em><span>${esc(n.mnemonic)}</span></p>` : ''}</li>`).join('')}</ol>`
          : `<p class="au-empty">這一集講：${esc(e.covers || e.title)}。<br>重點整理還在準備，先用聽的。</p>`}
        <p class="disclaim">口訣是自編的記憶輔助，不是法條原文。</p>
      </div>`;
    document.body.append(bg, sh);
    document.body.classList.add('au-lock');
    syncSheet();
    const close = () => closeNotes();
    bg.onclick = close;
    sh.querySelector('.au-x').onclick = close;
    sh.querySelector('.au-sh-play').onclick = () => auToggle(id);
    sh._ret = fromEl && fromEl.querySelector ? fromEl.querySelector('.au-main') : null;
    sh._key = ev => { if (ev.key === 'Escape') { sh._kb = true; close(); } };
    document.addEventListener('keydown', sh._key);
    // 往下拖可以關（手機習慣）
    let y0 = null, dy = 0;
    const grab = sh.querySelector('.au-sh-h');
    sh.addEventListener('touchstart', ev => { if (sh.querySelector('.au-sh-b').scrollTop > 0 && !grab.contains(ev.target)) return; y0 = ev.touches[0].clientY; dy = 0; sh.style.transition = 'none'; }, { passive: true });
    sh.addEventListener('touchmove', ev => { if (y0 == null) return; dy = Math.max(0, ev.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
    sh.addEventListener('touchend', () => { if (y0 == null) return; sh.style.transition = ''; sh.style.transform = ''; y0 = null; if (dy > 90) close(); });
    sh.tabIndex = -1;
    requestAnimationFrame(() => { bg.classList.add('in'); sh.classList.add('in'); sh.focus({ preventScroll: true }); });
  }
  function closeNotes(now) {
    const sh = document.getElementById('auSheet'), bg = document.getElementById('auBg');
    if (!sh) return;
    sheetId = null;
    document.removeEventListener('keydown', sh._key);
    document.body.classList.remove('au-lock');
    const ret = sh._ret;
    const done = () => { sh.remove(); if (bg) bg.remove(); };
    if (now || V2.reducedMotion()) done();
    else { sh.classList.remove('in'); if (bg) bg.classList.remove('in'); setTimeout(done, 260); }
    if (sh._kb && ret && ret.isConnected) ret.focus({ preventScroll: true });   // 用鍵盤關才把焦點還回去（手指點的不留框）
  }
  // 換頁時把彈出卡收掉
  window.addEventListener('popstate', () => closeNotes(true));

  // 首頁卡片：正在播就顯示集名和跳動的音條
  function audioNow() {
    const e = cur();
    return e ? { id: e.id, title: e.title, playing: auPlaying() } : null;
  }
  function onAudio(fn) { NR.subs.add(fn); return () => NR.subs.delete(fn); }

  Object.assign(V2, { mustReadCard, wireMustReadCard, renderMustRead, renderAudio, closeNotes, audioNow, onAudio });
})();
