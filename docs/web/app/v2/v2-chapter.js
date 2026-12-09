/*
 * v2-chapter.js — 領隊考試通 v2 介面：一節的學習流程：先試答 → 讀講義 → 記憶小卡 → 講給自己聽 → AI 助教 → 最後測驗 → 完成
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const I = V2.I;
  const SUBJ = V2.SUBJ;
  const T = V2.T;
  const WB = V2.WB;
  const aiChat = (...a) => V2.aiChat(...a);
  const aiOn = (...a) => V2.aiOn(...a);
  const api = (...a) => V2.api(...a);
  const enTok = (...a) => V2.enTok(...a);
  const esc = V2.esc;
  const launchNext = (...a) => V2.launchNext(...a);
  const micInput = (...a) => V2.micInput(...a);
  const passageHtml = (...a) => V2.passageHtml(...a);
  const quiz = (...a) => V2.quiz(...a);
  const questionCard = (...a) => V2.questionCard(...a);
  const reducedMotion = (...a) => V2.reducedMotion(...a);
  const toWav16k = (...a) => V2.toWav16k(...a);
  const translateBtn = (...a) => V2.translateBtn(...a);
  const vtSwap = (...a) => V2.vtSwap(...a);
  const wbLoad = (...a) => V2.wbLoad(...a);
  const wireTokens = (...a) => V2.wireTokens(...a);
  const wireTranslate = (...a) => V2.wireTranslate(...a);

  /* ================= 一節：先試答 → 讀小講義 → 記憶小卡 → 講給自己聽（高頻必做）→ 完成；題目隔一節再考 ================= */
  async function renderChapter(root, param) {
    const secId = param && typeof param === 'object' ? param.id : param;
    let readOnly = !!(param && typeof param === 'object' && param.read);
    if (!secId) { root.innerHTML = ''; return T.goto('dashboard'); }
    root.innerHTML = `<div class="v2-skel narrow" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    let c;
    try { c = await api('GET', '/api/path/chapter/' + encodeURIComponent(secId)); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">載入失敗：${esc(e.message)}</div></div>`; return; }
    await wbLoad();
    const sid = c.section.id;
    // 11-26：先試答 → 讀講義 → 記憶小卡 → 講給自己聽（AI 評分）→ AI 助教（只問本節要點，全部打勾）→ 最後測驗（全對才過）→ 拼上一片
    // 全部講得出就跳過助教；最後測驗沒全對就回助教補那幾點、再考那幾題
    const pre = Object.assign({}, (c.state && c.state.pretest) || {});
    const wasDone = !!(c.state && c.state.done_at);
    const preIds = (c.pretest || []).filter(id => !pre[id]);
    const order = ['pretest', 'lesson', 'card', 'feynman', 'tutor', 'final', 'done'];
    const legacy = { understand: 'lesson', encode: 'card', practice: 'feynman', recall: 'feynman' };
    let stage = c.state && c.state.stage ? (legacy[c.state.stage] || c.state.stage) : 'pretest';
    if (!order.includes(stage)) stage = 'pretest';
    if (stage === 'pretest' && !preIds.length) stage = 'lesson';
    if (c.state && c.state.done_at) stage = 'done';
    if (readOnly) stage = 'lesson';
    root.innerHTML = `<div class="v2-wrap narrow" id="chWrap"></div>`;
    const wrap = root.querySelector('#chWrap');
    const NAME = { pretest: '① 先試答', lesson: '② 讀講義', card: '③ 記憶小卡', feynman: '④ 講給自己聽', tutor: aiOn() ? '⑤ AI 助教' : '⑤ 自己對照', final: '⑥ 最後測驗', done: '完成' };
    const SHORT = { pretest: '先考', lesson: '講義', card: '小卡', feynman: '講出來', tutor: aiOn() ? '助教' : '對照', final: '測驗' };
    // 每個要點（講義的每一塊）目前講不講得出來：said／part／missed；助教與最後測驗共用
    const PT = (c.lesson || []).map((b, i) => (c.state && c.state.tutor && c.state.tutor.points && c.state.tutor.points[i]) || 'missed');
    const ptScore = () => Math.round(PT.reduce((a, x) => a + (x === 'said' ? 1 : x === 'part' ? 0.5 : 0), 0) / Math.max(1, PT.length) * 100);
    const ptLabel = (b) => { /* 提示不能露出答案：用伺服器的 hint（只留主題、遮掉正確選項） */ const i = (c.lesson || []).indexOf(b); const t = String(b.hint || `第 ${i + 1} 題的重點`); return t.length > 22 ? t.slice(0, 21) + '…' : t; };
    let retake = null; // 最後測驗沒全對：只重考答錯的那幾題（原題號）
    let finalTries = (c.state && c.state.final && c.state.final.tries) || 0;
    const secLabel = c.section.of > 1 ? `第 ${c.section.no}/${c.section.of} 節` : '';
    async function setStage(s, extra) {
      stage = s;
      try { await api('POST', '/api/path/chapter/' + encodeURIComponent(sid) + '/stage', Object.assign({ stage: s }, extra || {})); } catch (e) { /* 示範模式 */ }
      vtSwap(paint);
    }
    function nextStage() {
      let i = order.indexOf(stage) + 1;
      if (order[i] === 'lesson' && readOnly) i++;
      if (order[i] === 'card' && !(c.memos || []).length) i++;
      setStage(order[i]);
    }
    function head(sub) {
      if (readOnly) return `<div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">講義庫・${esc(SUBJ[c.kp.subject] || '')}・${esc(c.kp.tier_label)}</div><b style="font-size:18px">${esc(c.section.name || c.kp.title)}</b></div><button type="button" class="x-btn" aria-label="回講義庫" onclick="T.goto('v2-library')">${I.x}</button></div></div>`;
      return `<div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">全部第 ${c.index} / ${c.total} 節・${esc(SUBJ[c.kp.subject] || '')}・${esc(c.kp.tier_label)}</div><b style="font-size:18px">${esc(c.kp.title)}${secLabel ? '・' + secLabel : ''}${sub ? '・' + esc(sub) : ''}</b></div><button type="button" class="x-btn" aria-label="回到今日路徑" onclick="T.goto('dashboard')">${I.x}</button></div><div class="v2x-bar"><i style="--p:${(Math.round(order.indexOf(stage) / (order.length - 1) * 100)) / 100}"></i></div>${secSteps()}</div>`;
    }
    function secSteps() {
      const cur = order.indexOf(stage);
      return `<ol class="stepper" aria-label="這一節的關卡">${order.filter(x => x !== 'done').map((x, i) => {
        const cls = stage === 'done' || i < cur ? 'done' : (i === cur ? 'on' : '');
        return `<li class="${cls}"${i === cur ? ' aria-current="step"' : ''}><span class="dot">${cls === 'done' ? I.check.replace('<svg', '<svg width="14" height="14"') : i + 1}</span><span class="lb">${SHORT[x]}</span></li>`;
      }).join('')}</ol>`;
    }
    function cont(label, id, hint) { return `<div class="q-foot"><span class="kbd">${esc(hint || '')}</span><button type="button" class="v2-btn go" id="${id || 'chGo'}">${esc(label || '繼續')}</button></div>`; }
    function paint() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (stage === 'pretest') return preIds.length ? paintPretest() : nextStage();
      if (stage === 'lesson') return paintLesson();
      if (stage === 'card') return (c.memos || []).length ? paintCard() : nextStage();
      if (stage === 'feynman') return paintFeynman();
      if (stage === 'tutor') return PT.every(x => x === 'said') ? setStage('final') : paintTutor();
      if (stage === 'final') return paintFinal();
      return paintDone();
    }
    function paintLesson() {
      const blocks = (c.lesson || []).map((b, i) => `
        <section class="g-card read lesson-blk">
          <div class="lb-head"><span class="lb-n">${i + 1}</span><h2 class="v2-h2">${esc(b.title)}</h2>${pre[b.qid] ? `<span class="lb-pre ${pre[b.qid].ok ? 'ok' : 'bad'}">試答選 ${esc(pre[b.qid].pick)}・${pre[b.qid].ok ? '猜中了' : '沒猜中'}</span>` : ''}</div>
          ${b.question ? `<div class="lb-sent"><div class="v2-label">題目（答案在上方文章裡）</div><p class="q-stem" style="margin:6px 0">${enTok(b.question, b.qid, k => WB.set.has(k))}</p></div>` : ''}
          ${b.sentence ? `<div class="lb-sent"><div class="v2-label">${b.sentence_variant ? '例句（改寫句：同一個重點換句子；正式考時才看到原題）' : (window.TLE_TRACK === 'japanese' ? (pre[b.qid] ? '你剛試答的句子' : '原句（先讀懂）') : (pre[b.qid] ? '你剛試答的句子（點字看中文）' : '原句（先讀懂，點字看中文）'))}</div><p class="q-stem" style="margin:6px 0">${enTok(b.sentence, b.qid, k => WB.set.has(k))}</p>${translateBtn(b.sentence)}</div>` : ''}
          ${b.rule ? `<p class="lb-rule">${(c.english && window.TLE_TRACK !== 'japanese') ? enTok(b.rule, b.qid, k => WB.set.has(k)) : esc(b.rule)}</p>` : ''}
          ${b.background ? `<p class="lb-bg">${esc(b.background)}</p>` : ''}
          ${b.contrast ? `<div class="lb-ct"><span class="v2-label">容易搞混</span><span>${(c.english && window.TLE_TRACK !== 'japanese') ? enTok(b.contrast, b.qid, k => WB.set.has(k)) : esc(b.contrast)}</span></div>` : ''}
          ${(b.sources || []).length ? `<details class="fold"><summary>資料來源（${b.sources.length}）</summary><div>${b.sources.map(x => `<p><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a></p>`).join('')}</div></details>` : ''}
        </section>`).join('');
      wrap.innerHTML = head(NAME.lesson) + `<div id="chTopic"></div>
        <section class="g-card o-card"><span class="v2-label">${esc(c.kp.title)}${secLabel ? '・' + secLabel : ''}・這一節要懂的 ${c.lesson.length} 件事</span><h1 class="v2-h1" style="margin:8px 0">${esc(c.section.name || c.kp.title)}</h1><p style="margin:0;font-size:16px;line-height:1.7">${esc(c.kp.summary || '')}</p><p class="v2-sub" style="margin-top:10px">${Object.keys(pre).length ? `你剛試答了 ${Object.keys(pre).length} 題，猜中 ${Object.values(pre).filter(x => x.ok).length} 題；讀的時候順便找出正確答案和理由。` : '先慢慢讀完。'}接著做記憶小卡。這 ${c.section.count} 題會在你讀完下一節之後再考：隔開一段時間再考，記得比較牢。${c.english && window.TLE_TRACK !== 'japanese' ? '英文的字可以點，看中文意思。' : ''}</p></section>
        ${(c.passages || []).map(p => `<section class="g-card read">${passageHtml(p, (c.lesson[0] || {}).qid, k => WB.set.has(k), true)}</section>`).join('')}
        ${blocks}
        <section class="g-card tight">${readOnly
          ? `<div class="q-foot"><button type="button" class="v2-btn" id="chBack">回講義庫</button><button type="button" class="v2-btn go" id="chGo">${c.state && c.state.done_at ? '用記憶小卡複習一次' : '開始這一節：記憶小卡'}</button></div>`
          : cont('讀完了，做記憶小卡', 'chGo', c.english ? '正式考時就不能查翻譯了' : '接下來用小卡把重點記牢')}</section>`;
      if (c.english && window.TLE_TRACK !== 'japanese') wireTokens(wrap, '', k => WB.set.has(k), null, 'gloss');
      wireTranslate(wrap);
      // 11-27 專題提示卡：這一節的題目屬於哪個高頻專題；剛才試答沒猜中的會標出來。看完按「回到這一節」回來
      if (V2.topicHint) V2.topicHint(wrap.querySelector('#chTopic'), (c.lesson || []).map(b => b.qid).filter(Boolean), Object.keys(pre).filter(q => pre[q] && !pre[q].ok), { view: 'v2-chapter', param: readOnly ? { id: secId, read: true } : secId, label: '回到這一節' });
      const bk = wrap.querySelector('#chBack'); if (bk) bk.onclick = () => T.goto('v2-library');
      wrap.querySelector('#chGo').onclick = () => { if (readOnly) { readOnly = false; c.state = null; } nextStage(); };
    }
    function paintCard() {
      const um = c.user_memo && c.user_memo.text ? c.user_memo.text : '';
      wrap.innerHTML = head(NAME.card) + `
        <section class="g-card" style="display:flex;flex-direction:column;gap:14px"><h2 class="v2-h2">記憶小卡：這一節的 ${c.memos.length} 句口訣</h2><p class="v2-sub">先看口訣想一想它在講什麼，再點卡片翻面對照。</p>
          <div class="memo-list">${c.memos.map((m, i) => `<button type="button" class="flip" data-i="${i}" aria-pressed="false" aria-label="記憶小卡：${esc(m.text)}，點一下翻面看規則"><span class="flip-in"><span class="ff"><b>${esc(m.text)}</b><small>點一下翻面</small></span><span class="fb"><small>對照規則・再點一下翻回來</small><span>${esc(m.rule || m.text)}</span></span></span></button>`).join('')}</div>
        </section>
        <section class="g-card" style="display:flex;flex-direction:column;gap:10px"><label for="myMemo" class="v2-h2">我自己的口訣（選填）</label><textarea id="myMemo" class="v2-text" style="min-height:80px" placeholder="用你熟悉的人事物來聯想">${esc(um)}</textarea>
          ${aiOn() ? `<div id="aiMemo"></div>` : ''}
          ${cont('記住了，講給自己聽', 'chGo', '講得出來，才算真的懂')}</section>`;
      wrap.querySelectorAll('.flip').forEach(b => { b.onclick = () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }; });
      const ah = wrap.querySelector('#aiMemo');
      if (ah) aiChat(ah, { mode: 'mnemonic', kpId: c.kp.id, title: 'AI 幫你編口訣', placeholder: '說說你的工作、興趣或熟悉的事，AI 依此編口訣', autoStart: false });
      wrap.querySelector('#chGo').onclick = async () => {
        const txt = wrap.querySelector('#myMemo').value.trim();
        if (txt !== um) { try { await api('POST', '/api/path/memo', { kp: sid, text: txt }); } catch (e) { /* 略過 */ } }
        nextStage();
      };
    }
    function paintPretest() {
      wrap.innerHTML = '';
      quiz(wrap, {
        ids: preIds.slice(), pretest: sid, recall: false, remedial: false,
        header: (i, n) => head(`${NAME.pretest} ${Math.min(i + 1, n)}/${n}`) + (i === 0 ? `<section class="g-card tight pre-note"><b>先猜猜看，再讀講義</b><span>還沒讀就先作答，讀的時候會特別注意答案在哪裡，記得更牢。猜錯沒關係，不計分、不進錯題本。</span></section>` : ''),
        onDone: results => { results.forEach(r => { pre[r.id] = { pick: r.pick, ok: r.ok }; }); nextStage(); }
      });
    }
    function paintFeynman() {
      const MIC = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/></svg>`;
      const STOP = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>`;
      wrap.innerHTML = head(NAME.feynman) + `
        <section class="g-card" style="display:flex;flex-direction:column;gap:14px"><div class="fy-head"><h2 class="v2-h2">講給自己聽：不看資料，用自己的話講一次</h2></div><p class="v2-sub">假裝講給完全不懂的朋友聽。講不順的地方，就是還沒真正懂的地方。講完後${aiOn() ? ' AI 會評分，告訴你哪幾點講得好、哪幾點沒講到' : '系統會比對你講到了哪些重點'}；全部講得出來就直接去最後測驗。</p>
          <div class="fy-hints"><span>這一節要講 ${(c.lesson || []).length} 點，提示：</span><ol>${(c.lesson || []).map(b => `<li>${esc(ptLabel(b))}</li>`).join('')}</ol></div>
          <div class="fy-mic-row">
            <button type="button" class="fy-mic" id="fyMic" aria-pressed="false" aria-label="開始用講的">${MIC}<span class="fy-ring" aria-hidden="true"></span></button>
            <div class="fy-mic-tx"><b id="fyMicLabel">按麥克風，用講的</b><span id="fyMicSub" aria-live="polite">講完再按一次，講的內容會變成文字放進下面的框</span></div>
            <span class="fy-timer num" id="fyTimer" aria-hidden="true"></span>
          </div>
          <label for="fyText" class="v2-label">這一節（${esc(c.kp.title)}）講了哪些重點？</label>
          <textarea id="fyText" class="v2-text" placeholder="也可以用打的；Windows 也可以按「Windows 鍵＋H」用系統語音輸入"></textarea>
          ${cont('講完了，幫我對照重點', 'fyCheck')}</section><div id="fyAfter"></div>`;
      const ta = wrap.querySelector('#fyText');
      const micBtn = wrap.querySelector('#fyMic'), lab = wrap.querySelector('#fyMicLabel'), sub = wrap.querySelector('#fyMicSub'), timer = wrap.querySelector('#fyTimer');
      const isElectron = /Electron/i.test(navigator.userAgent);
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const MAX_SEC = 90;
      let mic = { state: 'idle' };
      function setUi(state, label, subText) {
        mic.state = state;
        micBtn.classList.toggle('rec', state === 'rec'); micBtn.classList.toggle('busy', state === 'busy');
        micBtn.setAttribute('aria-pressed', state === 'rec' ? 'true' : 'false');
        micBtn.setAttribute('aria-label', state === 'rec' ? '停止錄音' : '開始用講的');
        micBtn.innerHTML = (state === 'rec' ? STOP : MIC) + '<span class="fy-ring" aria-hidden="true"></span>';
        micBtn.disabled = state === 'busy';
        if (label) lab.textContent = label; if (subText !== undefined) sub.textContent = subText;
        if (state !== 'rec') { timer.textContent = ''; micBtn.style.removeProperty('--lv'); }
      }
      function appendText(t) { t = String(t || '').trim(); if (!t) return; ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + t; }
      function tick(t0) { const sec = Math.floor((Date.now() - t0) / 1000); timer.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} / 1:30`; return sec; }
      async function startRecorder() {
        let stream;
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
        catch (e) { setUi('idle', '麥克風打不開', e && e.name === 'NotAllowedError' ? '麥克風被擋住了：到 Windows 設定 › 隱私權與安全性 › 麥克風，允許桌面應用程式使用' : '找不到麥克風，可以先用打的'); return; }
        const rec = new MediaRecorder(stream); const chunks = [];
        rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        // 音量讓麥克風外圈跟著聲音放大（只動 transform）
        let ac = null, raf = 0;
        try { const AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); const an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(stream).connect(an); const d = new Uint8Array(an.fftSize);
          const loop = () => { an.getByteTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v - 128)); micBtn.style.setProperty('--lv', (1 + Math.min(1, m / 60) * .45).toFixed(3)); raf = requestAnimationFrame(loop); }; if (!reducedMotion()) loop(); } catch (e) { /* 沒有音量顯示也能錄 */ }
        const t0 = Date.now(); const iv = setInterval(() => { if (tick(t0) >= MAX_SEC && rec.state === 'recording') rec.stop(); }, 250);
        rec.onstop = async () => {
          clearInterval(iv); cancelAnimationFrame(raf); if (ac) ac.close().catch(() => {}); stream.getTracks().forEach(t => t.stop());
          setUi('busy', '正在把你講的轉成文字…', '大約幾秒鐘');
          try {
            const audio = await toWav16k(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
            const r = await api('POST', '/api/ai/transcribe', { audio, mime: 'audio/wav' });
            if (r.ok) { appendText(r.text); setUi('idle', '已轉成文字，可以再補講', '覺得講完了，就按下面「幫我對照重點」'); }
            else setUi('idle', '這次沒轉成文字', (r.reason || 'AI 暫時無法使用') + '；可以先用打的，或按 Windows 鍵＋H');
          } catch (e) { setUi('idle', '這次沒轉成文字', (e.message || '轉換失敗') + '；可以先用打的'); }
        };
        mic.stop = () => { if (rec.state === 'recording') rec.stop(); };
        rec.start(1000);
        setUi('rec', '正在聽…講完再按一次', '最長 1 分 30 秒；錄音只拿來轉文字，不會保存');
        tick(t0);
      }
      function startSpeechApi() {
        const r = new SR(); r.lang = 'zh-TW'; r.continuous = true; r.interimResults = true;
        const base = ta.value.trim(); let finalTxt = '';
        r.onresult = e => { let interim = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) finalTxt += t; else interim += t; } ta.value = (base ? base + '\n' : '') + finalTxt + interim; };
        r.onerror = e => { setUi('idle', '語音辨識停了', e.error === 'not-allowed' ? '麥克風被擋住了' : '可以再按一次，或改用打的'); };
        r.onend = () => { if (mic.state === 'rec') setUi('idle', '已轉成文字，可以再補講', '覺得講完了，就按下面「幫我對照重點」'); };
        const t0 = Date.now(); const iv = setInterval(() => { if (mic.state !== 'rec') return clearInterval(iv); if (tick(t0) >= MAX_SEC) r.stop(); }, 250);
        mic.stop = () => r.stop();
        r.start(); setUi('rec', '正在聽…講完再按一次', '講的內容會直接出現在下面的框');
      }
      micBtn.onclick = () => {
        if (mic.state === 'rec') { if (mic.stop) mic.stop(); return; }
        if (mic.state === 'busy') return;
        if (aiOn() && window.MediaRecorder && navigator.mediaDevices) return startRecorder();
        if (SR && !isElectron) return startSpeechApi();
        setUi('idle', '語音轉文字要先設定 AI', '在「附錄 › AI 學習教練」填入 Gemini 金鑰就能用；現在可以按 Windows 鍵＋H，用系統語音輸入直接講進下面的框');
        ta.focus();
      };
      wrap.querySelector('#fyCheck').onclick = async () => {
        if (mic.state === 'rec' && mic.stop) mic.stop();
        const after = wrap.querySelector('#fyAfter');
        const txt = ta.value.trim();
        if (!txt) { after.innerHTML = `<section class="g-card"><p class="v2-sub" role="status">還沒講或寫內容。按麥克風用講的，或在框裡打字，再按「幫我對照重點」。</p></section>`; ta.focus(); return; }
        const btn = wrap.querySelector('#fyCheck'); btn.disabled = true; btn.textContent = aiOn() ? 'AI 評分中…' : '比對中…';
        let r = null;
        if (aiOn()) { try { const j = await api('POST', '/api/ai/feynman-judge', { sec: sid, text: txt }); if (j && j.ok) r = Object.assign({ via: 'ai' }, j); } catch (e) { /* 改用離線比對 */ } }
        if (!r) {
          try {
            const k = await api('POST', '/api/path/feynman/check', { sec: sid, text: txt });
            r = { via: 'offline', score: k.coverage, good: '', missing: '', note: k.note, points: (k.points || []).map((p, i) => ({ i, status: p.status, comment: p.hit && p.hit.length && p.status !== 'missed' ? '講到：' + p.hit.join('、') : '' })) };
          } catch (e) { r = { via: 'offline', score: 0, points: (c.lesson || []).map((b, i) => ({ i, status: 'missed', comment: '' })) }; }
        }
        btn.disabled = false; btn.textContent = '再對照一次';
        (r.points || []).forEach(p => { if (p && PT[p.i] !== undefined && (PT[p.i] !== 'said')) PT[p.i] = p.status; });
        const saidN = PT.filter(x => x === 'said').length, n = PT.length, all = saidN === n;
        const rating = all ? 'clear' : (ptScore() >= 50 ? 'partial' : 'stuck');
        const ICON = { said: I.check.replace('<svg', '<svg width="16" height="16"'), part: '<span class="fy-half" aria-hidden="true"></span>', missed: '<span class="fy-empty" aria-hidden="true"></span>' };
        const ST = { said: '講出來了', part: '講到一部分', missed: '還沒講到' };
        const LBL = { clear: '講得出', partial: '講一半', stuck: '講不出' };
        after.innerHTML = `<section class="g-card" style="display:flex;flex-direction:column;gap:14px">
          <div class="fy-verdict"><div><span class="v2-label">${r.via === 'ai' ? 'AI 評分' : '系統比對'}</span><h2 class="v2-h2">講出 ${saidN} / ${n} 點・練習分 ${ptScore()} 分</h2></div><span class="fy-badge ${rating}">${LBL[rating]}</span></div>
          ${r.good ? `<p class="fy-say good"><b>講得好：</b>${esc(r.good)}</p>` : ''}${r.missing && !all ? `<p class="fy-say miss"><b>還缺：</b>${esc(r.missing)}</p>` : ''}
          <ul class="fy-points">${(c.lesson || []).map((b, i) => { const p = (r.points || []).find(x => x.i === i) || {}; const stt = PT[i]; return `<li class="${stt}"><span class="fy-ic">${ICON[stt]}</span><div><span class="fy-pt">${esc(b.rule || b.title)}</span><span class="fy-st">${ST[stt]}${p.comment ? '：' + esc(p.comment) : ''}</span></div></li>`; }).join('')}</ul>
          ${r.via !== 'ai' && r.note ? `<p class="kbd">${esc(r.note)}</p>` : ''}
          <div class="q-foot"><span class="kbd">${all ? '全部講得出來，不用找助教' : (aiOn() ? 'AI 助教只會問這一節沒講到的這幾點' : '沒設定 AI：改成自己對照講義、講得出來就打勾')}</span>
            <button type="button" class="v2-btn go" id="fyNext">${all ? '全部講得出，去最後測驗' : (aiOn() ? `找 AI 助教把 ${n - saidN} 點補起來` : `自己對照，把 ${n - saidN} 點補起來`)}</button></div></section>`;
        try { await api('POST', '/api/path/feynman', { kp: sid, rating, text: txt, auto: rating, coverage: ptScore() }); } catch (e) { /* 略過 */ }
        try { await api('POST', '/api/path/tutor', { sec: sid, points: PT, score: ptScore(), via: r.via === 'ai' ? 'ai' : 'self' }); } catch (e) { /* 略過 */ }
        c._fy = rating;
        after.querySelector('#fyNext').onclick = () => setStage(all ? 'final' : 'tutor');
        after.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      };
    }
    /* ---------- ⑤ AI 助教：只問這一節還沒講出來的要點，一次一點，講出來就打勾 ---------- */
    function paintTutor() {
      const L = c.lesson || [];
      const ai = aiOn();
      const firstTodo = () => PT.findIndex(x => x !== 'said');
      const listHtml = () => L.map((b, i) => `<li class="${PT[i]}${i === firstTodo() ? ' now' : ''}"><span class="tu-ck" aria-hidden="true">${PT[i] === 'said' ? I.check.replace('<svg', '<svg width="14" height="14"') : ''}</span><span>${esc(ptLabel(b))}</span><span class="tu-st">${PT[i] === 'said' ? '講出來了' : PT[i] === 'part' ? '講到一部分' : '還沒講'}</span></li>`).join('');
      wrap.innerHTML = head(NAME.tutor) + `
        <section class="g-card" style="display:flex;flex-direction:column;gap:12px">
          <div class="fy-verdict"><div><span class="v2-label">${ai ? '助教只問這一節的重點，一次一點' : '沒設定 AI：自己對照講義，講得出來就打勾'}</span><h2 class="v2-h2">把每一點講出來</h2></div><span class="tu-score" aria-live="polite">練習分 <b id="tuScore">${ptScore()}</b></span></div>
          <ul class="tu-list" id="tuList">${listHtml()}</ul>
        </section>
        <section class="g-card" id="tuBox" style="display:flex;flex-direction:column;gap:12px"></section>
        <section class="g-card tight"><div class="q-foot"><span class="kbd" id="tuHint">全部打勾才能去最後測驗</span><button type="button" class="v2-btn go" id="tuGo" disabled>去最後測驗</button></div></section>`;
      const box = wrap.querySelector('#tuBox'), go = wrap.querySelector('#tuGo');
      const refresh = () => {
        wrap.querySelector('#tuList').innerHTML = listHtml();
        wrap.querySelector('#tuScore').textContent = ptScore();
        const done = PT.every(x => x === 'said');
        go.disabled = !done;
        wrap.querySelector('#tuHint').textContent = done ? '全部講得出來了！' : `還有 ${PT.filter(x => x !== 'said').length} 點`;
        api('POST', '/api/path/tutor', { sec: sid, points: PT, score: ptScore(), via: ai ? 'ai' : 'self' }).catch(() => {});
        return done;
      };
      go.onclick = () => setStage('final');
      let hist = [];
      async function askPoint() {
        const i = firstTodo();
        if (i < 0) { refresh(); box.innerHTML = `<p class="tu-done" role="status">${I.check}全部 ${PT.length} 點都講出來了，去最後測驗吧。</p>`; go.focus(); return; }
        const b = L[i];
        if (!ai) {
          const card = await questionCard(b.qid);
          box.innerHTML = `<div class="v2-label">第 ${i + 1} 點：${esc(ptLabel(b))}</div>${card}<h3 class="tu-q">這題答案是哪一個？為什麼？先不看講義，用自己的話講出理由。</h3>
            <p class="v2-sub">講給自己聽、或寫在紙上都可以。講完再按「看重點」對照。</p>
            <div class="tu-reveal" id="tuRev" hidden><span class="v2-label">講義的重點</span><p>${esc(b.rule || b.title)}</p>${b.contrast ? `<p class="v2-sub">容易搞混：${esc(b.contrast)}</p>` : ''}</div>
            <div class="tu-act"><button type="button" class="v2-btn" id="tuShow">看重點</button><button type="button" class="v2-btn go" id="tuYes" hidden>跟我講的一樣，打勾</button><button type="button" class="v2-btn" id="tuNo" hidden>還不太會，先記一下</button></div>`;
          box.querySelector('#tuShow').onclick = () => { box.querySelector('#tuRev').hidden = false; box.querySelector('#tuYes').hidden = false; box.querySelector('#tuNo').hidden = false; box.querySelector('#tuShow').hidden = true; box.querySelector('#tuYes').focus(); };
          box.querySelector('#tuYes').onclick = () => { PT[i] = 'said'; refresh(); askPoint(); };
          box.querySelector('#tuNo').onclick = () => { PT[i] = 'part'; refresh(); T.toast('把這點多讀兩次，再按一次「看重點」前先自己講講看'); box.querySelector('#tuRev').hidden = true; box.querySelector('#tuYes').hidden = true; box.querySelector('#tuNo').hidden = true; box.querySelector('#tuShow').hidden = false; };
          return;
        }
        hist = [{ role: 'ai', text: `第 ${i + 1} 點（${ptLabel(b)}）：先看上面這一題。你覺得答案是哪一個？為什麼？用自己的話講講看，講錯沒關係。` }];
        const card = await questionCard(b.qid);
        box.innerHTML = card + `<div class="ai-box"><div class="ai-head"><span class="dot"></span>AI 助教・第 ${i + 1} / ${PT.length} 點<span class="v2-sub" style="margin-left:auto;font-weight:500">只講這一題・依官方答案與講義</span></div>
          <div class="ai-msgs" aria-live="polite"></div>
          <form class="ai-form"><textarea class="v2-input tu-in" rows="2" placeholder="用自己的話回答，也可以按麥克風用講的" aria-label="回答 AI 助教"></textarea><button type="button" class="mic-s" aria-label="用講的輸入"></button><button type="submit" class="v2-btn small dark">送出</button></form>
          <p class="mic-msg" role="status"></p>
          <div class="tu-act"><button type="button" class="v2-btn small ghost" id="tuPeek">這點我忘了，先看重點</button></div></div>`;
        const msgs = box.querySelector('.ai-msgs'), form = box.querySelector('form'), inp = form.querySelector('textarea'), mm = box.querySelector('.mic-msg');
        const add = (role, text) => { const d = document.createElement('div'); d.className = 'ai-msg ' + role; d.textContent = text; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; };
        add('ai', hist[0].text);
        micInput(form.querySelector('.mic-s'), inp, t => { mm.textContent = t; });
        inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
        box.querySelector('#tuPeek').onclick = () => { add('note', '講義重點：' + (b.rule || b.title)); hist.push({ role: 'ai', text: '（考生先看了講義重點）現在請不看講義，用自己的話再講一次。' }); add('ai', '看完了嗎？現在不看講義，用自己的話再講一次。'); inp.focus(); };
        form.onsubmit = async (e) => {
          e.preventDefault();
          const t = inp.value.trim(); if (!t) return;
          inp.value = ''; hist.push({ role: 'me', text: t }); add('me', t);
          const wait = add('note', 'AI 助教看你的回答…');
          let r = null;
          try { r = await api('POST', '/api/ai/tutor', { sec: sid, point: i, history: hist }); } catch (err) { r = null; }
          wait.remove();
          if (!r || !r.ok) { add('note', 'AI 目前無法使用（' + ((r && r.reason) || '離線') + '）。改用自己對照：按「這點我忘了，先看重點」對照，講得出來再告訴我。'); return; }
          hist.push({ role: 'ai', text: r.reply }); add('ai', r.reply);
          if (r.verdict === 'said') { PT[i] = 'said'; refresh(); add('note', `第 ${i + 1} 點打勾！練習分 ${ptScore()}`); setTimeout(askPoint, reducedMotion() ? 300 : 1200); }
          else { if (r.verdict === 'part' && PT[i] === 'missed') { PT[i] = 'part'; refresh(); } inp.focus(); }
        };
        inp.focus();
      }
      refresh();
      askPoint();
    }
    /* ---------- ⑥ 最後測驗：全對才算過；沒全對回助教補那幾點，再考那幾題 ---------- */
    function paintFinal() {
      const all = c.final_test || (c.practice || []).map(id => ({ qid: id, id, variant: false, formal: false }));
      const items = retake ? all.filter(x => retake.includes(x.qid)) : all;
      if (!items.length) return setStage('done');
      const drillIds = new Set(items.filter(x => !x.variant && !x.formal).map(x => x.id));
      wrap.innerHTML = '';
      quiz(wrap, {
        ids: items.map(x => x.id), drillIds, shuffle: true, recall: false, remedial: false,
        header: (i, n) => head(`${NAME.final} ${Math.min(i + 1, n)}/${n}`) + (i === 0 ? `<section class="g-card tight pre-note"><b>${retake ? '再考剛剛沒答對的題' : '最後測驗：全對才算過這一節'}</b><span>${items.some(x => x.variant) ? '有改寫題的會換句子考同一個重點；' : ''}選項順序打亂過，靠理解不靠記位置。</span></section>` : ''),
        onDone: async results => {
          items.forEach(x => { x.formal = false; });
          finalTries += 1;
          const wrong = results.filter(r => !r.ok).map(r => (items.find(x => x.id === r.id) || {}).qid).filter(Boolean);
          const okN = results.length - wrong.length;
          L_wrongToTutor(wrong);
          try { await api('POST', '/api/path/tutor', { sec: sid, points: PT, score: ptScore(), via: aiOn() ? 'ai' : 'self', final: { ok: okN, n: results.length } }); } catch (e) { /* 略過 */ }
          if (!wrong.length) { retake = null; return setStage('done'); }
          retake = wrong;
          const names = wrong.map(q => { const b = (c.lesson || []).find(x => x.qid === q); return b ? ptLabel(b) : ''; }).filter(Boolean);
          wrap.innerHTML = head(NAME.final) + `<section class="g-card" style="display:flex;flex-direction:column;gap:12px" aria-live="polite">
            <h2 class="v2-h2">答對 ${okN} / ${results.length} 題，還差一點</h2>
            <p class="v2-sub">沒答對的 ${wrong.length} 題，對應的重點是：${esc(names.join('、'))}。先回${aiOn() ? ' AI 助教' : '去自己對照'}把這幾點講出來，再重考這幾題，全對就拼上這一片。</p>
            <div class="q-foot"><span class="kbd">${finalTries >= 3 ? '今天卡住了也沒關係，明天再來會比較清楚' : ''}</span><span style="display:flex;gap:10px;flex-wrap:wrap">${finalTries >= 3 ? '<button type="button" class="v2-btn" id="fnLater">明天再來</button>' : ''}<button type="button" class="v2-btn go" id="fnBack">回去把這幾點補起來</button></span></div></section>`;
          wrap.querySelector('#fnBack').onclick = () => setStage('tutor');
          const lt = wrap.querySelector('#fnLater'); if (lt) lt.onclick = () => T.goto('dashboard');
          wrap.querySelector('#fnBack').focus();
        }
      });
    }
    function L_wrongToTutor(wrongQids) {
      (c.lesson || []).forEach((b, i) => { if (wrongQids.includes(b.qid)) PT[i] = 'missed'; });
    }
    function paintDone() {
      const pv = Object.values(pre);
      const secs = (c.kp_sections || []).map(x => x.id === sid ? Object.assign({}, x, { status: 'done', done_at: x.done_at || new Date().toISOString() }) : x);
      const idx = Math.max(0, secs.findIndex(x => x.id === sid));
      const doneN = secs.filter(x => x.status === 'done').length;
      const complete = secs.length > 0 && doneN === secs.length;
      const kp = { id: c.kp.id, title: c.kp.title, subject: c.kp.subject, tier: c.kp.tier, past: c.kp.past, sections: secs, completed_at: new Date().toISOString() };
      const left = secs.length - doneN;
      const notes = [pv.length ? `試答猜中 ${pv.filter(x => x.ok).length} / ${pv.length} 題，` : '', '最後測驗全對。'].join('');
      const already = wasDone;
      wrap.innerHTML = head(NAME.done) + `<section class="g-card done-card" aria-live="polite">
        <div class="done-stamp">${window.TLEStamp ? TLEStamp.svg(kp, { uid: 'dn', fresh: idx, asPartial: true }) : ''}</div>
        <div><h2>${complete ? '集滿一枚入境章' : `拼上第 ${idx + 1} 片`}</h2>
          <p>${complete ? `${esc(c.kp.title)}的 ${secs.length} 片都拼上了。` : `${esc(c.kp.title)}還差 ${left} 片就集滿。`}${notes}</p>
          <p class="pcs-line">${doneN} / ${secs.length} 片</p>
          <p style="margin-top:10px">${already ? '' : ((c.final_test || []).some(x => x.variant) ? `這一節有 ${(c.final_test || []).filter(x => x.variant).length} 題是用改寫題考的，明天會用原題再考一次（今日路徑的「隔天再考」）。` : '')}間隔複習會在你快忘記時出現，每週有模擬考。</p>
          <div class="hero-actions"><button type="button" class="v2-btn go" id="chNext">繼續</button><button type="button" class="v2-btn" id="chBook">看集章冊</button></div></div></section>`;
      // 讀完的那一片先從外面拼進來；整枚集滿時再「蓋」一次章
      if (complete && window.TLEStamp) {
        const box = wrap.querySelector('.done-stamp');
        setTimeout(() => { if (!box.isConnected) return; box.innerHTML = TLEStamp.svg(kp, { uid: 'dn2' }); const st = box.querySelector('.stamp'); if (st && !reducedMotion()) st.classList.add('thunk'); }, reducedMotion() ? 0 : 760);
      }
      const b = wrap.querySelector('#chNext');
      b.onclick = async () => { if (!(c.state && c.state.done_at)) { try { await api('POST', '/api/path/chapter/' + encodeURIComponent(sid) + '/stage', { stage: 'done' }); } catch (e) { /* 略過 */ } } launchNext(); };
      wrap.querySelector('#chBook').onclick = () => T.goto('v2-library');
      b.focus();
    }
    paint();
  }

  Object.assign(V2, { renderChapter });
})();
