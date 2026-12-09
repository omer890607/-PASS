/*
 * pacing.js — 答題配速訓練中心（唯讀視圖 pacing，導覽標籤「配速訓練」，圖示 ⏱）。
 * 定位：只練「節奏」，不評正確性、不送出作答、不寫入任何紀錄；所有計時只存在本檔閉包記憶體，
 *       離場即清除，重新整理回到預設畫面。
 * 資料來源：四科各發一次唯讀 GET /api/questions?subject=<sid>&interleave=0
 *          （固定原始題序、不隨機；後端已剝除正解欄位）。科名取自每科 questions[0].subject_name。
 * 配額推算：目標秒數 = scoring.subjects[sid].minutes * 60 / mock_count，一律由設定檔欄位現算，不寫死。
 * 計時口徑：每題 qid 累計毫秒 acc[qid]；進題記時間戳、離題把經歷併入 acc；回看再回來會累加；
 *          本題即時秒數 = acc[qid] + (現在 − 本題進入時間戳)；全場已用 = 各題 acc 加總 + 本題即時。
 * 介面：單一 200ms 輪詢時脈；換題才完整重渲染，tick 只更新特定 DOM 節點並用簽名避免無謂重繪；
 *       離場透過包裝既有 __tleMockTeardown（僅包一次）清掉計時器。圖表為純 SVG；零第三方依賴。
 * 語氣：描述節奏現況與訓練建議，不做結果承諾式措辭；全繁體中文。
 */
'use strict';
(function () {
  const T = window.T;
  if (!T) return;
  const V = window.VIEWS = window.VIEWS || {};
  const esc = T.esc;

  // 唯一的輪詢時脈：200ms 更新數字與條寬；禁止第二個計時器、禁止 DOM 觀察器。
  const TICK_MS = 200;
  // 偏慢區間上限＝配額 1.5 倍；超過即為超時帶。
  const SLOW_MULT = 1.5;

  /* ------------------------------ 閉包狀態（全部僅存記憶體） ------------------------------ */
  let loaded = null;          // { sid: { name, total, questions:[…] } }，進入視圖後快取於記憶體
  let viewRef = null;         // 目前掛載的視圖元素
  let phase = 'loading';       // loading | error | setup | live | report

  // 設定頁選項
  let selSid = null;          // 選取科目 id
  let countChoice = '20';     // '10' | '20' | 'full'

  // 本場題目與記憶體狀態
  let deck = [];              // 本場題目物件（淺拷貝切片，不回寫來源）
  let cur = 0;                // 目前題索引
  let acc = {};               // qid -> 累計毫秒（離開該題時結帳；回看累加）
  let picked = {};            // qid -> 點選的選項代號（僅高亮，不計分）
  let flagged = {};           // qid -> 是否標記（僅記憶體，方便回頭看）
  let qEnteredAt = null;      // 本題進入時間戳（毫秒）；null 表示目前不在任何題目上

  // 執行期資源
  let ticker = null;          // 單一計時器代碼
  let tickSig = '';           // tick 畫面簽名：值未變就不寫 DOM

  /* ------------------------------ 設定推算 helper ------------------------------ */
  // 取該科評分設定（minutes 考試分鐘數、mock_count 模擬題數）；欄位缺漏時回 null，由上層誠實呈現。
  function subjCfg(sid) {
    const c = T.state && T.state.scoring && T.state.scoring.subjects && T.state.scoring.subjects[sid];
    return c && Number.isFinite(Number(c.minutes)) && Number.isFinite(Number(c.mock_count)) ? c : null;
  }
  // 目標秒數／題 = 考試分鐘數*60 / 模擬題數（現算，禁止寫死）。
  function targetSec(sid) {
    const c = subjCfg(sid);
    if (!c) return null;
    return Number(c.minutes) * 60 / Number(c.mock_count);
  }
  // 設定檔科名作為 subject_name 缺漏時的後備顯示名（顯示仍優先使用題目內的 subject_name）。
  function cfgName(sid) {
    const c = subjCfg(sid);
    return (c && c.name) || sid || '未命名科目';
  }

  /* ------------------------------ 數字與格式 helper ------------------------------ */
  // 秒數 → mm:ss（無條件捨去，避免邊界跳動）
  function fmtMS(sec) {
    sec = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  // 秒數 → 1 位小數；非數字回 —
  function f1(v) {
    return Number.isFinite(Number(v)) ? Number(v).toFixed(1) : '—';
  }
  // 毫秒 → 秒（2 位小數，報告用）
  function msToSec(ms) { return (Number(ms) || 0) / 1000; }

  /* ============================== 生命週期：進場／離場清掃 ============================== */
  // 只清執行期資源（計時器、目前題時間戳、畫面簽名）；不刪 loaded 快取、不碰本機儲存、不碰題目資料。
  function teardownRuntime() {
    if (ticker !== null) {
      clearInterval(ticker);
      ticker = null;
    }
    qEnteredAt = null;
    tickSig = '';
  }

  // 模組載入時把既有 teardown 鉤子包一層，確保任何切視圖（T.goto）都會順手清掉本檔計時器；
  // wired 旗標保證只包一次，避免重複遞迴包裝。
  let wired = false;
  function wrapTeardownHook() {
    if (wired) return;
    wired = true;
    const prev = (typeof window.__tleMockTeardown === 'function') ? window.__tleMockTeardown : null;
    window.__tleMockTeardown = function () {
      try { if (prev) prev(); } catch (e) { /* 原鉤子例外不影響本檔清掃 */ }
      teardownRuntime();
    };
  }
  wrapTeardownHook();

  // 視圖進場：先清一次可能殘留的計時器，再給載入卡，避免背景繼續計時。
  async function render(view) {
    teardownRuntime();
    viewRef = view;
    phase = 'loading';
    view.innerHTML = `<div class="pc-stack">
      <div class="card pc-card">
        <div class="section-title">配速訓練載入中…</div>
        <p class="muted">平行讀取四科題目（唯讀、原始題序）；本頁只練作答節奏，不評正確性、不送出作答、不寫入紀錄，計時僅存在當下畫面。</p>
      </div>
    </div>`;
    try {
      await ensureLoaded();
      if (Object.keys(loaded).length === 0) throw new Error('四科皆未取得題目');
      phase = 'setup';
      mountSetup(view);
    } catch (e) {
      phase = 'error';
      view.innerHTML = `<div class="pc-stack">
        <div class="card pc-card pc-error">
          <div class="section-title">配速訓練資料取得失敗</div>
          <p class="muted" style="color:inherit">${esc(e && e.message ? e.message : '無法讀取題目清單，請確認應用程式已載入題庫後重新進入。')}</p>
          <p class="muted">本頁不會以快取或假資料填滿畫面；失敗也不會送出任何作答。其餘刷題、錯題本、模擬考等功能不受影響。</p>
          <div class="pc-controls" style="margin-top:12px">
            <button class="btn btn-ghost" id="pcErrBack">返回主畫面</button>
          </div>
        </div>
      </div>`;
      const back = document.getElementById('pcErrBack');
      if (back) back.onclick = () => T.goto('dashboard');
    }
  }

  // 平行對四科各發一次唯讀 GET；任一失敗即整體失敗，由上層顯示誠實錯誤卡。
  async function ensureLoaded() {
    if (loaded) return loaded;
    const entries = Object.entries((T.state && T.state.scoring && T.state.scoring.subjects) || {});
    if (!entries.length) throw new Error('評分分科設定尚未載入');
    const pairs = await Promise.all(entries.map(async ([sid]) => {
      const r = await T.api('GET', '/api/questions', { subject: sid, interleave: 0 });
      const qs = Array.isArray(r && r.questions) ? r.questions : [];
      // 完整友善科名優先取題目內 subject_name；缺漏才退回設定檔名，不自行硬寫異名。
      const name = (qs[0] && qs[0].subject_name) || cfgName(sid);
      const total = Number.isFinite(Number(r && r.total)) ? Number(r.total) : qs.length;
      return [sid, { name, total, questions: qs }];
    }));
    loaded = {};
    pairs.forEach(([sid, data]) => { loaded[sid] = data; });
    return loaded;
  }

  /* ============================== 畫面(1) 設定 setup ============================== */
  function availableSids() {
    return Object.keys(loaded || {}).filter(sid => Array.isArray(loaded[sid].questions) && loaded[sid].questions.length);
  }

  function mountSetup(view) {
    const sids = availableSids();
    if (!selSid || !loaded[selSid] || !loaded[selSid].questions.length) selSid = sids[0] || null;

    const subjButtons = sids.map(sid => {
      const d = loaded[sid];
      const sel = sid === selSid;
      return `<button type="button" class="pc-opt${sel ? ' sel' : ''}" data-pc-subj="${esc(sid)}" aria-pressed="${sel}">${esc(d.name)}</button>`;
    }).join('');

    const countOptions = [
      { v: '10', label: '10 題（短時間熱身）' },
      { v: '20', label: '20 題（一般節奏練習）' },
      { v: 'full', label: '完整科（依模擬題數；不足則用實際可用數）' }
    ];
    const countButtons = countOptions.map(o =>
      `<button type="button" class="pc-opt${countChoice === o.v ? ' sel' : ''}" data-pc-count="${esc(o.v)}" aria-pressed="${countChoice === o.v}">${esc(o.label)}</button>`
    ).join('');

    view.innerHTML = `<div class="pc-stack">
      <section class="v19-hero">
        <h2>答題配速訓練</h2>
        <p>只練作答節奏，不評正確、不寫入紀錄；計時僅存在當下畫面，離開或重整即消失。想檢查答案，可於結束後從超時清單點回單題複習。</p>
      </section>

      <div class="card pc-card">
        <div class="v19-label">選擇科目（單科練習）</div>
        <div class="pc-opts" role="group" aria-label="選擇科目">${subjButtons}</div>
        <div class="pc-setup-info" id="pcSetupInfo"></div>

        <div class="v19-label">本場題數</div>
        <div class="pc-opts" role="group" aria-label="選擇本場題數">${countButtons}</div>

        <div class="card pc-edu-card">
          <div class="section-title" style="margin-top:0">配速策略（先看懂再開跑）</div>
          <ol class="pc-edu-list">
            <li><b>目標是穩定，不是拼快：</b>每題配額依各科模擬設定現算（英語 60 秒／題，其餘各科 72 秒／題，實際以本頁數字為準）；穩定在配額內決策，比忽快忽慢更接近真考節奏。</li>
            <li><b>單題超過配額 1.5 倍仍無把握：</b>先選一個有印象的選項、做標記，繼續往下，避免單題吃掉全場時間。</li>
            <li><b>預留檢查緩衝：</b>真考最後應保留 5–10 分鐘回填空白、覆核標記題；練習時也注意不要把配額用滿。</li>
            <li><b>不會的題不要戀戰：</b>先標記跳過，結束報告會列出超時題，再回到單題看解析與對應知識點。</li>
          </ol>
        </div>

        <div class="pc-controls">
          <button class="btn btn-primary" id="pcStart" ${selSid ? '' : 'disabled'}>開始配速練習</button>
          <button class="btn btn-ghost" id="pcSetupBack">返回主畫面</button>
        </div>
      </div>
    </div>`;

    // 科目選取：只更新記憶體選擇與資訊卡，不發任何請求、不切題庫
    view.querySelectorAll('[data-pc-subj]').forEach(b => {
      b.onclick = () => {
        selSid = b.dataset.pcSubj;
        view.querySelectorAll('[data-pc-subj]').forEach(x => x.classList.toggle('sel', x.dataset.pcSubj === selSid));
        refreshSetupInfo();
      };
    });
    // 題數選取
    view.querySelectorAll('[data-pc-count]').forEach(b => {
      b.onclick = () => {
        countChoice = b.dataset.pcCount;
        view.querySelectorAll('[data-pc-count]').forEach(x => x.classList.toggle('sel', x.dataset.pcCount === countChoice));
        refreshSetupInfo();
      };
    });

    const start = document.getElementById('pcStart');
    if (start) start.onclick = startSessionFromSetup;
    const back = document.getElementById('pcSetupBack');
    if (back) back.onclick = () => T.goto('dashboard');

    refreshSetupInfo();
  }

  // 依選擇回算本場有效題數與配額，即時顯示；不發請求。
  function effectiveCount() {
    if (!selSid || !loaded[selSid]) return 0;
    const avail = loaded[selSid].questions.length;
    const mc = Number(subjCfg(selSid) && subjCfg(selSid).mock_count) || avail;
    let n;
    if (countChoice === 'full') n = Math.min(mc, avail);
    else n = Number(countChoice);
    return Math.max(0, Math.min(Math.floor(n) || 0, avail));
  }

  function refreshSetupInfo() {
    const box = document.getElementById('pcSetupInfo');
    if (!box || !selSid || !loaded[selSid]) return;
    const d = loaded[selSid];
    const t = targetSec(selSid);
    const cfg = subjCfg(selSid);
    const n = effectiveCount();
    const sessionBudgetMin = t != null ? (n * t / 60) : null;
    const rows = [
      ['目標配額', t != null ? `${f1(t)} 秒／題` : '設定不足'],
      ['完整科題量', `${d.total} 題（實際取得 ${d.questions.length} 題）`],
      ['考試預算', cfg ? `${Number(cfg.minutes)} 分鐘` : '設定不足'],
      ['本場題數', n > 0 ? `${n} 題` : '此科無可用題目'],
      ['本場配額時長', sessionBudgetMin != null ? `約 ${sessionBudgetMin.toFixed(1)} 分鐘（配額 × 題數）` : '—']
    ];
    box.innerHTML = `<div class="pc-info-grid">
      ${rows.map(([k, v]) => `<div class="pc-kv"><span class="muted">${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
    </div>`;
  }

  function startSessionFromSetup() {
    if (!selSid || !loaded[selSid] || !loaded[selSid].questions.length) {
      T.toast('此科目前沒有可用題目，請換一科。');
      return;
    }
    const t = targetSec(selSid);
    if (t == null) { T.toast('此科配額設定不足，無法開始計時。'); return; }
    const n = effectiveCount();
    if (n <= 0) { T.toast('本場題數為 0，無法開始。'); return; }
    // 切片建立本場 deck；不保留任何對來源陣列的寫回路徑
    const questions = loaded[selSid].questions.slice(0, n);
    startSession(questions);
  }

  /* ============================== 畫面(2) 配速作答 live ============================== */
  function startSession(questions) {
    deck = questions;
    cur = 0; acc = {}; picked = {}; flagged = {}; qEnteredAt = null;
    phase = 'live';
    mountLiveShell(viewRef);
    ticker = setInterval(tick, TICK_MS); // 全檔唯一計時器
    gotoQ(0);
  }

  // 靜態骨架一次建立；每題內容與數字分開更新，換題才重繪題幹。
  function mountLiveShell(view) {
    const t = targetSec(selSid);
    view.innerHTML = `<div class="pc-stack">
      <div class="card pc-card pc-top">
        <div class="pc-top-main">
          <div class="pc-timer" id="pcTimer">00:00</div>
          <div class="pc-quota" id="pcQuota">配額 ${t != null ? f1(t) : '—'} 秒／題</div>
          <span class="pc-band pc-band-steady" id="pcBand">穩定</span>
        </div>
        <div class="pc-dual">
          <div class="pc-track-block">
            <div class="pc-track-head"><span>時間預算耗用</span><b id="pcTimeLabel">00:00 / —</b></div>
            <div class="pc-track"><i class="pc-fill-time" id="pcTimeFill"></i></div>
          </div>
          <div class="pc-track-block">
            <div class="pc-track-head"><span id="pcProgHead">題目進度（已選 0）</span><b id="pcProgLabel">1 / ${deck.length}</b></div>
            <div class="pc-track"><i class="pc-fill-prog" id="pcProgFill"></i></div>
          </div>
        </div>
        <div class="pc-stats">
          <div class="pc-stat"><span class="muted">全場已用</span><b id="pcStatUsed">00:00</b></div>
          <div class="pc-stat"><span class="muted">已選題數</span><b id="pcStatPicked">0</b></div>
          <div class="pc-stat"><span class="muted">平均每題</span><b id="pcStatAvg">—</b></div>
          <div class="pc-stat"><span class="muted">推估完成 vs 配額</span><b id="pcStatEta">—</b></div>
        </div>
      </div>

      <div class="card pc-card pc-qcard" id="pcQRoot"></div>

      <div class="pc-controls pc-controls-live">
        <button class="btn btn-ghost" id="pcPrev">上一題</button>
        <button class="btn btn-ghost" id="pcMark">標記（回頭看）</button>
        <button class="btn btn-ghost" id="pcNext">下一題</button>
        <button class="btn btn-primary" id="pcEnd">結束並看報告</button>
      </div>
    </div>`;

    const prev = document.getElementById('pcPrev');
    const next = document.getElementById('pcNext');
    const mark = document.getElementById('pcMark');
    const end = document.getElementById('pcEnd');
    if (prev) prev.onclick = () => gotoQ(cur - 1);
    if (next) next.onclick = () => gotoQ(cur + 1);
    if (mark) mark.onclick = toggleMark;
    if (end) end.onclick = finishLive;
  }

  // 結帳目前題：把「進入以來經歷」併入 acc；然後清空時間戳。回看會再累加，而非覆蓋。
  function commitCurrent() {
    if (qEnteredAt === null) return;
    const q = deck[cur];
    if (q) acc[q.id] = (acc[q.id] || 0) + (Date.now() - qEnteredAt);
    qEnteredAt = null;
  }

  // 切到第 i 題：先結帳舊題、更新索引、開新時間戳、完整重繪題目、立即 paint 一次。
  function gotoQ(i) {
    if (i < 0 || i >= deck.length) return;
    commitCurrent();
    cur = i;
    qEnteredAt = Date.now();
    renderQuestion();
    refreshControls();
    tickSig = '';
    tick(true);
  }

  function toggleMark() {
    const q = deck[cur];
    if (!q) return;
    flagged[q.id] = !flagged[q.id];
    refreshControls();
  }

  // 題幹＋A–D 選項完整重繪（僅換題時呼叫）；點選只存記憶體並高亮，不計分、不送作答。
  function renderQuestion() {
    const root = document.getElementById('pcQRoot');
    if (!root) return;
    const q = deck[cur];
    if (!q) return;
    const letters = ['A', 'B', 'C', 'D'];
    const options = letters.map(k => {
      const text = (q.options && q.options[k] != null) ? String(q.options[k]) : '';
      const sel = picked[q.id] === k;
      return `<button type="button" class="pc-option${sel ? ' sel' : ''}" data-pc-opt="${k}">
        <span class="pc-opt-key">${k}</span><span class="pc-opt-text">${esc(text)}</span>
      </button>`;
    }).join('');
    root.innerHTML = `
      <div class="pc-q-head">
        <span class="pc-q-pos">第 ${cur + 1} / ${deck.length} 題</span>
        ${flagged[q.id] ? '<span class="pc-flag">已標記</span>' : ''}
        ${q.subject_name ? `<span class="pc-q-subj">${esc(q.subject_name)}</span>` : ''}
      </div>
      <p class="pc-stem">${esc(q.stem || '')}</p>
      <div class="pc-option-list">${options}</div>
      <p class="muted pc-hint">點選只供記憶體高亮與節奏統計，不評對錯；可隨時上一題／下一題切換，回看會把累計時間併入該題。</p>`;

    root.querySelectorAll('[data-pc-opt]').forEach(b => {
      b.onclick = () => {
        picked[q.id] = b.dataset.pcOpt;
        root.querySelectorAll('[data-pc-opt]').forEach(x => x.classList.toggle('sel', x.dataset.pcOpt === picked[q.id]));
        tickSig = ''; // 已選數變化，下一 tick 更新統計列
      };
    });
  }

  function refreshControls() {
    const prev = document.getElementById('pcPrev');
    const next = document.getElementById('pcNext');
    const mark = document.getElementById('pcMark');
    if (prev) prev.disabled = cur <= 0;
    if (next) next.disabled = cur >= deck.length - 1;
    if (mark) {
      const q = deck[cur];
      mark.textContent = flagged[q && q.id] ? '取消標記' : '標記（回頭看）';
      mark.classList.toggle('sel', !!flagged[q && q.id]);
    }
  }

  // 目前題即時秒數（acc 累加值＋本次進入時間）
  function liveSeconds() {
    const q = deck[cur];
    if (!q) return 0;
    const base = acc[q.id] || 0;
    const now = qEnteredAt !== null ? Date.now() - qEnteredAt : 0;
    return msToSec(base + now);
  }
  // 全場已用秒數＝各題 acc 加總＋本題即時
  function totalUsedMs() {
    let sum = 0;
    Object.keys(acc).forEach(k => { sum += acc[k] || 0; });
    const q = deck[cur];
    if (q && qEnteredAt !== null) sum += Date.now() - qEnteredAt;
    return sum;
  }
  // 已碰過（有累計或目前所在）的題數；平均節奏以「真的花了時間的題」計
  function touchedCount() {
    let n = 0;
    Object.keys(acc).forEach(k => { if ((acc[k] || 0) > 0) n += 1; });
    const q = deck[cur];
    // 目前題若尚未結帳（acc 無正值）才另行計入；回看已結帳題時該題已在迴圈計過，不重複
    if (q && qEnteredAt !== null && !((acc[q.id] || 0) > 0)) n += 1;
    return n;
  }

  // 單一 tick：只更新數字、類別與條寬；簽名相同就直接 return，不動 DOM。
  function tick(force) {
    if (phase !== 'live' || ticker === null) return;
    const q = deck[cur];
    if (!q) return;
    const t = targetSec(selSid);
    if (t == null) return;

    const liveSec = liveSeconds();
    const band = liveSec <= t ? 'steady' : (liveSec <= t * SLOW_MULT ? 'slow' : 'over');
    const usedMs = totalUsedMs();
    const budgetMs = t * deck.length * 1000;
    const consumedPct = Math.min(100, usedMs / budgetMs * 100);
    const progPct = Math.min(100, ((cur + 1) / deck.length) * 100);
    const pickedN = Object.keys(picked).length;
    const touched = touchedCount();
    const avgSec = touched > 0 ? (usedMs / 1000) / touched : 0;
    const estSec = avgSec * deck.length;
    const deltaSec = (t * deck.length) - estSec;

    const sig = [
      Math.floor(liveSec * 10), band, Math.floor(usedMs / 100),
      consumedPct.toFixed(1), progPct.toFixed(1), pickedN,
      avgSec.toFixed(2), deltaSec.toFixed(1)
    ].join('|');
    if (!force && sig === tickSig) return;
    tickSig = sig;

    setText('pcTimer', fmtMS(liveSec));
    const bandEl = document.getElementById('pcBand');
    if (bandEl) {
      bandEl.className = 'pc-band pc-band-' + band;
      bandEl.textContent = band === 'steady' ? '穩定' : band === 'slow' ? '偏慢' : '超時 · 先選一個再說';
    }
    const timeFill = document.getElementById('pcTimeFill');
    if (timeFill) timeFill.style.width = consumedPct.toFixed(1) + '%';
    setText('pcTimeLabel', `${fmtMS(usedMs / 1000)} / ${fmtMS(t * deck.length)}`);
    const progFill = document.getElementById('pcProgFill');
    if (progFill) progFill.style.width = progPct.toFixed(1) + '%';
    setText('pcProgLabel', `${cur + 1} / ${deck.length} 題`);
    const progHead = document.getElementById('pcProgHead');
    if (progHead) progHead.textContent = `題目進度（已選 ${pickedN}）`;

    setText('pcStatUsed', fmtMS(usedMs / 1000));
    setText('pcStatPicked', String(pickedN));
    setText('pcStatAvg', touched > 0 ? f1(avgSec) + ' 秒' : '—');
    const etaEl = document.getElementById('pcStatEta');
    if (etaEl) {
      etaEl.textContent = touched > 0
        ? (deltaSec >= 0 ? `預估提前 ${f1(deltaSec)} 秒` : `預估超時 ${f1(-deltaSec)} 秒`)
        : '—';
    }
  }
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  // 結束作答：結帳目前題、停止計時器、進入報告（不計正確性）。
  function finishLive() {
    commitCurrent();
    teardownRuntime();
    phase = 'report';
    renderReport(viewRef);
  }

  /* ============================== 畫面(3) 配速報告 report ============================== */
  function renderReport(view) {
    const t = targetSec(selSid);
    const cfg = subjCfg(selSid);
    const n = deck.length;
    // 每題秒數（未碰過為 0）；timed 只收有花時間的題供平均／極值／標準差
    const rows = deck.map(q => ({ q, sec: msToSec(acc[q.id] || 0) }));
    const timed = rows.filter(r => r.sec > 0);
    const totalSec = rows.reduce((a, r) => a + r.sec, 0);
    const meanSec = timed.length ? timed.reduce((a, r) => a + r.sec, 0) / timed.length : 0;
    const minSec = timed.length ? Math.min.apply(null, timed.map(r => r.sec)) : 0;
    const maxSec = timed.length ? Math.max.apply(null, timed.map(r => r.sec)) : 0;
    // 母體標準差：sqrt(平均((x − 平均)^2))，用於衡量節奏一致性（忽快忽慢程度）
    const popStd = timed.length
      ? Math.sqrt(timed.reduce((a, r) => a + Math.pow(r.sec - meanSec, 2), 0) / timed.length)
      : 0;
    const sessionBudgetSec = t != null ? t * n : 0;
    const deltaSec = sessionBudgetSec - totalSec;

    // 超時清單：超過 1.5 倍配額
    const overList = timed.filter(r => r.sec > t * SLOW_MULT)
      .sort((a, b) => b.sec - a.sec);

    // 全科目預估：以本場實測平均配速推估完整科（mock_count 題）總時長，對比考試分鐘預算
    const mc = cfg ? Number(cfg.mock_count) : 0;
    const fullBudgetSec = cfg ? Number(cfg.minutes) * 60 : 0;
    const projSec = meanSec * mc;
    const projDiff = fullBudgetSec - projSec;

    view.innerHTML = `<div class="pc-stack">
      <div class="card pc-card">
        <div class="section-title">配速報告 <span class="hint">僅統計花費時間，不評正確性；資料存於當下畫面</span></div>
        <div class="pc-report-grid">
          <div class="pc-rstat"><span class="muted">本場題數</span><b>${n}</b></div>
          <div class="pc-rstat"><span class="muted">總作答時間</span><b>${fmtMS(totalSec)}</b></div>
          <div class="pc-rstat"><span class="muted">平均每題</span><b>${timed.length ? f1(meanSec) + ' 秒' : '—'}</b></div>
          <div class="pc-rstat"><span class="muted">最快題</span><b>${timed.length ? f1(minSec) + ' 秒' : '—'}</b></div>
          <div class="pc-rstat"><span class="muted">最慢題</span><b>${timed.length ? f1(maxSec) + ' 秒' : '—'}</b></div>
          <div class="pc-rstat"><span class="muted">母體標準差</span><b>${timed.length ? f1(popStd) + ' 秒' : '—'}</b></div>
          <div class="pc-rstat"><span class="muted">本場配額</span><b>${t != null ? f1(t * n) + ' 秒' : '—'}</b></div>
          <div class="pc-rstat"><span class="muted">配額結餘／不足</span>
            <b class="${deltaSec >= 0 ? 'pc-ok' : 'pc-danger'}">${deltaSec >= 0 ? `結餘 ${f1(deltaSec)} 秒` : `不足 ${f1(-deltaSec)} 秒`}</b>
          </div>
        </div>
        <p class="muted pc-note">平均、最快、最慢與標準差以「實際花到時間的題」計算；未碰過（直接跳過）的題不納入節奏極值，但在下方長條圖保留位置。</p>
      </div>

      <div class="card pc-card">
        <div class="section-title">每題秒數分布 <span class="hint">紅＝超過配額 1.5 倍；實線為目標配額參考線</span></div>
        ${barChart(rows, t)}
      </div>

      <div class="card pc-card">
        <div class="section-title">全科目預估 <span class="hint">以本場平均配速推估完整科題量</span></div>
        ${projectionBlock({ cfg, mc, meanSec, fullBudgetSec, projSec, projDiff, timedLen: timed.length })}
      </div>

      <div class="card pc-card">
        <div class="section-title">超時題清單（&gt; ${f1(t * SLOW_MULT)} 秒）</div>
        ${overList.length ? `<ul class="pc-over-list">${overList.map(r => `
          <li class="pc-over-item">
            <span class="pc-over-id">${esc(r.q.id)}</span>
            <span class="pc-over-sec">${f1(r.sec)} 秒</span>
            <button type="button" class="btn btn-ghost btn-sm" data-pc-jump="${esc(r.q.id)}">點此複習單題</button>
          </li>`).join('')}</ul>`
          : '<p class="muted">本場沒有超過 1.5 倍配額的題目。</p>'}
      </div>

      <div class="card pc-card">
        <div class="section-title">數據化教學建議</div>
        <ol class="pc-advice">${adviceItems({ meanSec, target: t, popStd, overList, timedLen: timed.length }).map(a => `<li>${a}</li>`).join('')}</ol>
      </div>

      <div class="pc-controls">
        <button class="btn btn-primary" id="pcRetry">重練本場（重置計時）</button>
        <button class="btn btn-ghost" id="pcReportBack">返回主畫面</button>
      </div>
    </div>`;

    // 超時題跳既有單題複習視圖（唯讀導覽；不帶任何計時或作答狀態）
    view.querySelectorAll('[data-pc-jump]').forEach(b => {
      b.onclick = () => T.goto('practice', 'single:' + b.dataset.pcJump);
    });
    const retry = document.getElementById('pcRetry');
    if (retry) retry.onclick = resetToSetup;
    const back = document.getElementById('pcReportBack');
    if (back) back.onclick = () => T.goto('dashboard');
  }

  // 純 SVG 長條圖：viewBox 自適應、寬度 100%；未碰過的題以淺色細條表示位置；目標參考線用實線。
  function barChart(rows, target) {
    const W = 560, H = 170, padL = 34, padR = 8, padT = 14, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const n = rows.length || 1;
    const maxSec = Math.max(target * SLOW_MULT, Math.max.apply(null, rows.map(r => r.sec).concat([target])));
    const yOf = sec => padT + plotH - (sec / maxSec) * plotH;
    const slot = plotW / n;
    const bw = Math.max(2, Math.min(14, slot * 0.6));
    const targetY = yOf(target);

    const bars = rows.map((r, i) => {
      const x = padL + i * slot + (slot - bw) / 2;
      const h = (r.sec / maxSec) * plotH;
      const y = padT + plotH - h;
      const fill = r.sec <= 0
        ? 'var(--line)'
        : (r.sec > target * SLOW_MULT ? 'var(--danger)' : 'var(--primary)');
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" rx="2" fill="${fill}">
        <title>第 ${i + 1} 題 ${esc(r.q.id)}：${f1(r.sec)} 秒</title>
      </rect>`;
    }).join('');

    // 參考線兩端的小型標示文字；座標皆在 viewBox 內，窄屏由 CSS 等比縮放。
    return `<svg class="pc-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="每題秒數長條圖與目標參考線">
      <line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${W - padR}" y2="${targetY.toFixed(1)}" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="5 4"/>
      <text x="${padL}" y="${targetY - 4}" font-size="11" fill="var(--accent)">目標 ${f1(target)} 秒</text>
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--line)" stroke-width="1"/>
      ${bars}
      <text x="${padL}" y="${H - 8}" font-size="11" fill="var(--muted)">淺色＝未實際作答；依序由第 1 題排到第 ${n} 題</text>
    </svg>`;
  }

  function projectionBlock(p) {
    if (!p.timedLen) {
      return '<p class="muted">本場沒有實際計時資料，無法推估完整科節奏；至少完成並結帳若干題後再看。</p>';
    }
    const early = p.projDiff >= 0;
    return `<div class="pc-proj">
      <div class="pc-kv"><span class="muted">完整科模擬題數</span><b>${p.mc} 題</b></div>
      <div class="pc-kv"><span class="muted">本場平均配速</span><b>${f1(p.meanSec)} 秒／題</b></div>
      <div class="pc-kv"><span class="muted">推估完整科總時長</span><b>${fmtMS(p.projSec)}（約 ${f1(p.projSec / 60)} 分鐘）</b></div>
      <div class="pc-kv"><span class="muted">考試預算</span><b>${p.fullBudgetSec ? fmtMS(p.fullBudgetSec) : '—'}</b></div>
      <div class="pc-kv"><span class="muted">對比預算</span>
        <b class="${early ? 'pc-ok' : 'pc-danger'}">${early ? `約可提前 ${f1(p.projDiff / 60)} 分鐘` : `約可能超時 ${f1(-p.projDiff / 60)} 分鐘`}</b>
      </div>
      <p class="muted pc-note">此為以本場平均推得的節奏估算，受題目難度差異與練習狀態影響，僅作調整練習強度的參考，不是成績預測。</p>
    </div>`;
  }

  // 依數據規則產生多條建議；任一規則成立即列出，不寫死單一結論。
  function adviceItems(p) {
    const out = [];
    if (p.target == null) {
      out.push('目前缺少配額設定，請先確認評分設定載入完成。');
      return out;
    }
    if (p.timedLen === 0) {
      out.push('尚無計時樣本；建議先進行一輪短題數（10 題）熱身，觀察自己的決策節奏。');
      return out;
    }
    if (p.meanSec > p.target * 1.05) {
      out.push(`平均 ${f1(p.meanSec)} 秒高於配額 ${f1(p.target)} 秒：遇到無把握題目時，建議先選一個印象較深的選項並標記，快速往下，把時間留給會作答的題。`);
    }
    if (p.timedLen >= 3 && p.popStd > p.target * 0.5) {
      out.push(`母體標準差 ${f1(p.popStd)} 秒偏大、節奏忽快忽慢：建議把每題視為「固定預算」，決策前先預估時間，練習穩定的切換頻率而非追求單題最快。`);
    }
    if (p.overList.length > 0) {
      out.push(`有 ${p.overList.length} 題超過 1.5 倍配額：建議點上方清單逐題回顧解析與對應知識點，並複習這些題常見的決策卡點（如條件判斷、數字題、長題幹）。`);
    }
    if (out.length === 0) {
      out.push(`平均 ${f1(p.meanSec)} 秒接近配額、且無明顯超時題：目前節奏大致穩定；下一輪可試著在每題內預留小幅檢查時間，模擬真考最後回填空白的空間。`);
    }
    out.push('練習結束後記得對照超時題補強對應知識點；配速是可練習的習慣，宜以多輪平均值觀察改善，不宜只看單一輪次。');
    return out;
  }

  // 重練：清除本場記憶體（不影響 loaded 快取與外部資料），回到設定頁。
  function resetToSetup() {
    teardownRuntime();
    deck = []; cur = 0; acc = {}; picked = {}; flagged = {}; qEnteredAt = null;
    phase = 'setup';
    mountSetup(viewRef);
  }

  // 註冊唯讀視圖；導覽由 ui.js buildNav 以加法掛入 primaryIds。
  V.pacing = { id: 'pacing', label: '配速訓練', icon: 'review', render: render };
})();
