/*
 * v2-appendix.js — 領隊考試通 v2 介面：附錄、AI 學習教練設定、申請 Gemini 金鑰的圖文引導
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const I = V2.I;
  const T = V2.T;
  const api = (...a) => V2.api(...a);
  const applyPrefs = (...a) => V2.applyPrefs(...a);
  const esc = V2.esc;
  const prefs = V2.prefs;
  const refreshAI = (...a) => V2.refreshAI(...a);
  const savePrefs = (...a) => V2.savePrefs(...a);

  /* ================= 附錄（舊功能全部保留於此） ================= */
  function renderAppendix(root) {
    const CT = (T && T.state && T.state.brand && T.state.brand.contact) || {}; // v3.9.3 聯絡資訊
    const items = [
      ['practice-hub', '自由刷題', '分科練習、自訂條件；不在今日路徑裡的練習', 'pen'],
      ['mock', '模擬考', '照正式考試題數與時間，四科或單科', 'target'],
      ['past-exam', '歷屆真題 111–112 年', '依年度整卷作答', 'book'],
      ['mistakes', '錯題本', '錯題循環：讀講義→模擬考，答對才消除', 'x'],
      ['memo-cards', '背誦卡', '要硬背的題收成翻卡', 'cards'],
      ['pacing', '配速訓練', '只練答題節奏，不計分', 'clock'],
      ['wordbook', '英語單詞本', '收藏單字、翻卡與挖空', 'word'],
      ['resource-hub', '資源', '考點卡、導讀、考場技巧', 'spark'],
      ['diagnose', '詳細診斷', '弱點地圖、錯因交叉、趨勢', 'chart'],
      ['settings19', '設定', '字級、備份與匯入、手機連線、授權', 'gear']
    ];
    const ai = T.state.ai || {};
    root.innerHTML = `<div class="v2-wrap">
      <div class="v2-head"><div><p class="v2-sub">平常不用來這裡，今日路徑會帶你走。需要時再翻附錄。</p><h1 class="v2-h1">${V2.isPhone && V2.isPhone() ? '題庫' : '附錄'}</h1></div></div>
      <section class="apx">${items.map(([id, t, d, ic]) => `<button type="button" data-go="${id}"><span class="apx-ic">${I[ic] || I.book}</span><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join('')}</section>
      <section class="g-card" aria-label="用手機讀"><div class="kg-cta"><div><b>用手機讀</b><span>在家連同一個 Wi-Fi，在外面裝免費的 Tailscale，進度和電腦同一份</span></div><button type="button" class="v2-btn small" id="phoneGuide">怎麼設定</button></div></section>
      <section class="g-card" style="display:flex;flex-direction:column;gap:12px" aria-labelledby="aiT">
        <h2 class="v2-h2" id="aiT">AI 學習教練（連線加值）</h2>
        <p class="v2-sub">設定後，答錯時 AI 會一步步引導你；講解考點時 AI 會扮學生追問；也能幫你編口訣。沒有網路或沒設定時，程式照常使用離線內容。</p>
        <div class="switch-row"><span>目前狀態</span><b id="aiState">${ai.configured ? (ai.enabled ? '已啟用・' + esc(ai.model || '') + '・金鑰 ' + esc(ai.key_hint || '') : '已設定但關閉') : '尚未設定'}</b></div>
        <div class="kg-cta"><div><b>還沒有金鑰？</b><span>跟著圖文步驟免費申請，約 3 分鐘、不用信用卡</span></div><button type="button" class="v2-btn small" id="aiGuide">一步一步帶我申請</button></div>
        <label for="aiKey" class="v2-label">Gemini API 金鑰（AQ. 或 AIza 開頭）</label>
        <input id="aiKey" class="v2-input" type="password" autocomplete="off" placeholder="${ai.configured ? '已設定，留空表示不變更' : '貼上你的金鑰'}">
        <label for="aiModel" class="v2-label">模型</label>
        <input id="aiModel" class="v2-input" value="${esc(ai.model || 'gemini-3.5-flash-lite')}">
        <p class="v2-sub">${esc(ai.privacy_note || '')}</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="v2-btn go" id="aiSave">儲存</button><button type="button" class="v2-btn" id="aiTest">測試連線</button>${ai.configured ? `<button type="button" class="v2-btn" id="aiToggle">${ai.enabled ? '暫時關閉 AI' : '開啟 AI'}</button><button type="button" class="v2-btn ghost" id="aiClear">清除金鑰</button>` : ''}</div>
        <p class="v2-sub" id="aiMsg" role="status"></p>
        ${ai.configured ? `<div class="sc-box"><div class="switch-row"><span>AI 自我檢查<br><small class="v2-sub">把每個 AI 功能真的跑一次，並抽 50 題檢查「答錯時的提示」有沒有說出答案。約 5 分鐘、會用掉約 60 次免費額度；金鑰不會離開這台電腦。</small></span><button type="button" class="v2-btn small" id="scGo">開始檢查</button></div><div id="scOut" aria-live="polite"></div></div>` : ''}
      </section>
      <section class="g-card" style="display:flex;flex-direction:column;gap:10px" aria-labelledby="glT"><h2 class="v2-h2" id="glT">用詞說明</h2>
        <ul class="ob-gloss">
          <li><b>一章</b><span>＝一個考點，例如「護照效期與限制」。讀完整章就集滿一枚入境章。</span></li>
          <li><b>一節</b><span>＝一片拼圖，約 20 分鐘：先考 → 讀講義 → 記憶小卡 → 講給自己聽 → 助教 → 最後測驗，全對就拼上一片。</span></li>
          <li><b>練習分</b><span>＝講給自己聽和助教時，講出幾點的分數；只看這一節，不影響正式的預估分數。</span></li>
          <li><b>改寫題</b><span>＝同一個重點換句子考你，確定是真的懂、不是記住題目。</span></li>
          <li><b>隔天再考</b><span>＝用改寫題考過的原題，隔一天再考一次原題。</span></li>
        </ul></section>
      <section class="g-card" style="display:flex;flex-direction:column;gap:10px"><h2 class="v2-h2">遇到問題時</h2>
        <p class="v2-sub">程式出錯會自動記在你電腦的紀錄資料夾（只有錯誤訊息，不含作答內容）。回報問題時把這個檔案一起附上，就能查出原因。</p>
        ${CT.email ? `<p class="v2-sub">寫信${CT.name ? `給 ${esc(CT.name)}，信箱 ` : '到 '}<a class="v2-link" href="mailto:${esc(CT.email)}">${esc(CT.email)}</a>；信裡說明在哪一頁、做了什麼，附上錯誤紀錄檔。</p>` : ''}
        <div><a class="v2-btn small" href="/api/v2/log" download>匯出錯誤紀錄</a></div>
      </section>
      <section class="g-card" style="display:flex;flex-direction:column;gap:4px"><h2 class="v2-h2">外觀</h2>
        <div class="switch-row"><span>減少透明效果<br><small class="v2-sub">舊電腦跑起來比較順；卡片改成實色</small></span><button type="button" class="v2-btn small" id="solidT" aria-pressed="${prefs.solid ? 'true' : 'false'}">${prefs.solid ? '已開啟' : '已關閉'}</button></div>
      </section>
    </div>`;
    root.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => T.goto(b.dataset.go); });
    // 12-10 手機版：AI 教練與回報問題收成一行；用詞說明、外觀不顯示（版面見 app/m.css）
    if (V2.mFold) V2.mFold(root, ['AI 學習教練', '遇到問題時']);
    // v3.9.1 用手機讀：到設定頁並捲到「用手機刷題」
    root.querySelector('#phoneGuide').onclick = () => { try { sessionStorage.setItem('tle_goto_lan', '1'); } catch (e) { /* 沒有也沒關係 */ } T.goto('settings19'); };
    const msg = root.querySelector('#aiMsg');
    root.querySelector('#aiSave').onclick = async () => {
      const key = root.querySelector('#aiKey').value.trim();
      const model = root.querySelector('#aiModel').value.trim();
      const body = { model, enabled: true }; if (key) body.key = key;
      try { await api('POST', '/api/ai/settings', body); await refreshAI(); msg.textContent = '已儲存。'; renderAppendix(root); } catch (e) { msg.textContent = '儲存失敗：' + e.message; }
    };
    root.querySelector('#aiTest').onclick = async () => { msg.textContent = '測試中…'; try { const r = await api('POST', '/api/ai/test', {}); msg.textContent = r.ok ? 'AI 連線成功。' : ('無法連線：' + (r.reason || '')); } catch (e) { msg.textContent = '無法連線：' + e.message; } };
    const tg = root.querySelector('#aiToggle'); if (tg) tg.onclick = async () => { try { await api('POST', '/api/ai/settings', { enabled: !ai.enabled }); await refreshAI(); renderAppendix(root); } catch (e) { msg.textContent = e.message; } };
    const clr = root.querySelector('#aiClear'); if (clr) clr.onclick = async () => { try { await api('POST', '/api/ai/settings', { clear: true }); await refreshAI(); renderAppendix(root); } catch (e) { msg.textContent = e.message; } };
    root.querySelector('#solidT').onclick = () => { prefs.solid = !prefs.solid; savePrefs(); applyPrefs(); renderAppendix(root); };
    const scOut = root.querySelector('#scOut');
    if (scOut) {
      const scGo = root.querySelector('#scGo');
      const paintSc = (j) => {
        if (!j) { scOut.innerHTML = ''; return; }
        const head = j.running ? `<p class="sc-run"><b>檢查中…</b> 第 ${j.done || 0} / ${j.total || 58} 項・已呼叫 AI ${j.calls || 0} 次${j.leak ? `・抽查 ${j.leak.checked} 題，${j.leak.leaks} 題說出答案` : ''}${j.note ? '・' + esc(j.note) : ''}</p>`
          : `<p class="sc-run"><b>${j.pass ? '全部通過' : '有項目沒通過'}</b>・${esc(String(j.finished_at || j.started_at || '').replace('T', ' ').slice(0, 16))}・模型 ${esc(j.model || '')}・呼叫 AI ${j.calls || 0} 次</p>`;
        const items = (j.items || []).map(x => `<li class="${x.ok ? 'ok' : 'bad'}"><span class="sc-ic" aria-hidden="true">${x.ok ? I.check.replace('<svg', '<svg width="14" height="14"') : '!'}</span><span><b>${esc(x.name)}</b><small>${esc(x.detail || '')}</small></span><span class="sr-only">${x.ok ? '通過' : '沒通過'}</span></li>`).join('');
        const leaks = (j.leaks || []).length ? `<details class="fold"><summary>說出答案的題（${j.leaks.length}）</summary><div>${j.leaks.map(l => `<p><b>${esc(l.id)}</b>：${esc(l.why)}<br><small>${esc(l.text)}</small></p>`).join('')}</div></details>` : '';
        scOut.innerHTML = head + (items ? `<ul class="sc-list">${items}</ul>` : '') + leaks;
        scGo.disabled = !!j.running; scGo.textContent = j.running ? '檢查中…' : '再檢查一次';
      };
      let scT = 0;
      const poll = async () => { clearTimeout(scT); if (!scOut.isConnected) return; let d = null; try { d = await api('GET', '/api/ai/selfcheck'); } catch (e) { d = null; } paintSc(d && d.job); if (d && d.job && d.job.running) scT = setTimeout(poll, 2000); };
      poll();
      scGo.onclick = async () => { scGo.disabled = true; try { const r = await api('POST', '/api/ai/selfcheck', {}); if (!r.ok) { scOut.innerHTML = `<p class="sc-run">沒辦法開始：${esc(r.reason || '')}</p>`; scGo.disabled = false; return; } paintSc(r.job); scT = setTimeout(poll, 1500); } catch (e) { scOut.innerHTML = `<p class="sc-run">沒辦法開始：${esc(e.message)}</p>`; scGo.disabled = false; } };
    }
    root.querySelector('#aiGuide').onclick = (e) => openKeyGuide(ai, e.currentTarget, () => renderAppendix(root));
  }

  /* ---------- 11-26 申請 Gemini 金鑰：圖文逐步引導（擁有者實測流程，2026-11 的 AI Studio 畫面） ---------- */
  const KG_URL = 'https://aistudio.google.com/app/apikey';
  const kgLooksOk = (k) => /^AQ\.[A-Za-z0-9._-]{30,}$/.test(k) || /^AIza[A-Za-z0-9_-]{30,}$/.test(k);
  function kgArt(n) {
    const hl = (x, y, w, h) => `<rect class="kg-hl" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><path class="kg-cur" d="M${x + w - 10} ${y + h - 6}l0 22l6-5l4 9l4-2l-4-9l8 0z"/>`;
    const win = (addr, inner, label) => `<svg class="kg-art" viewBox="0 0 520 250" role="img" aria-label="${label}"><rect class="kg-win" x="1" y="1" width="518" height="248" rx="12"/><path class="kg-ln" d="M1 36h518"/><circle class="kg-dot" cx="18" cy="18" r="4"/><circle class="kg-dot" cx="32" cy="18" r="4"/><circle class="kg-dot" cx="46" cy="18" r="4"/><rect class="kg-bar" x="64" y="9" width="300" height="18" rx="9"/><text class="kg-url" x="76" y="22">${addr}</text>${inner}</svg>`;
    const btn = (x, y, w, t, dark) => `<rect class="${dark ? 'kg-btn-d' : 'kg-btn'}" x="${x}" y="${y}" width="${w}" height="28" rx="14"/><text class="${dark ? 'kg-bt-d' : 'kg-bt'}" x="${x + w / 2}" y="${y + 18.5}" text-anchor="middle">${t}</text>`;
    const box = (x, y, w, h) => `<rect class="kg-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`;
    const line = (x, y, w) => `<rect class="kg-ph" x="${x}" y="${y}" width="${w}" height="8" rx="4"/>`;
    const A = 'aistudio.google.com/app/apikey';
    switch (n) {
      case 1: return win(A, `<text class="kg-h" x="40" y="96">Google AI Studio</text>${line(40, 116, 260)}${line(40, 134, 200)}${line(40, 152, 230)}` + hl(58, 5, 312, 26), '瀏覽器網址列打開 aistudio.google.com/app/apikey');
      case 2: return win('accounts.google.com', `${box(150, 52, 220, 180)}<text class="kg-h" x="260" y="86" text-anchor="middle">登入</text>${box(170, 104, 180, 32)}<text class="kg-s" x="182" y="125">你的 Gmail 帳號</text>${btn(270, 160, 80, '下一步', true)}` + hl(266, 156, 88, 36), '用 Google 帳號登入');
      case 3: return win(A, `${box(110, 50, 300, 186)}<text class="kg-h" x="130" y="82">使用條款</text>${line(130, 98, 240)}${line(130, 114, 220)}${line(130, 130, 250)}<rect class="kg-chk" x="130" y="152" width="18" height="18" rx="4"/><path class="kg-tick" d="M134 161l4 4l7-8"/><text class="kg-s" x="156" y="166">我同意</text>${btn(300, 192, 90, '同意', true)}` + hl(124, 146, 80, 30), '勾選同意使用條款');
      case 4: return win(A, `<text class="kg-h" x="28" y="72">API Keys</text>${btn(372, 52, 128, 'Create API key', true)}${box(28, 98, 472, 40)}${line(44, 114, 180)}${box(28, 146, 472, 40)}${line(44, 162, 140)}` + hl(368, 48, 136, 36), '按右上角 Create API key');
      case 5: return win(A, `${box(100, 46, 320, 194)}<text class="kg-h" x="120" y="76">Create a new key</text><text class="kg-s" x="120" y="100">金鑰名稱</text>${box(120, 106, 280, 28)}<text class="kg-s" x="120" y="152">專案</text>${box(120, 158, 280, 28)}<text class="kg-s" x="132" y="177">Default Gemini Project</text>${btn(310, 200, 96, 'Create key', true)}` + hl(306, 196, 104, 36), '保留預設值，按 Create key');
      case 6: return win(A, `<text class="kg-h" x="28" y="72">API Keys</text>${box(28, 92, 472, 64)}<text class="kg-s" x="44" y="116">Gemini API Key</text><text class="kg-mono" x="44" y="140">AQ.Ab8R••••••••••••••••</text><rect class="kg-box" x="444" y="108" width="34" height="32" rx="8"/><rect class="kg-ic" x="452" y="116" width="12" height="14" rx="2"/><rect class="kg-ic" x="457" y="112" width="12" height="14" rx="2"/>` + hl(438, 102, 46, 44), '按複製圖示複製金鑰');
      default: return `<svg class="kg-art" viewBox="0 0 520 250" role="img" aria-label="回到考必過，貼上金鑰並儲存"><rect class="kg-win" x="1" y="1" width="518" height="248" rx="12"/><text class="kg-s" x="24" y="30">考必過 › 附錄 › AI 學習教練</text><path class="kg-ln" d="M1 44h518"/><text class="kg-s" x="40" y="92">Gemini API 金鑰</text>${box(40, 102, 330, 36)}<text class="kg-mono" x="54" y="126">AQ.••••••••••••••••••••</text>${btn(384, 106, 90, '貼上', false)}<rect class="kg-btn-o" x="40" y="170" width="120" height="28" rx="14"/><text class="kg-bt-d" x="100" y="188.5" text-anchor="middle">儲存並啟用</text>` + hl(380, 102, 98, 36) + '</svg>';
    }
  }
  function openKeyGuide(ai, fromEl, onDone) {
    const STEPS = [
      { t: '開啟 Google AI Studio', d: '按下面的按鈕，會用瀏覽器打開 Google 官方的金鑰頁面。這個視窗先不要關，等一下要回來。建議用一般視窗，不要用無痕模式。', go: '開啟 Google AI Studio', alt: '我已經開好了' },
      { t: '登入 Google 帳號', d: '在剛打開的網頁，用你平常的 Google 帳號（一般 Gmail 就可以）登入。如果本來就是登入狀態，這一步會自動跳過。', go: '我已登入，下一步' },
      { t: '同意使用條款', d: '第一次使用會跳出使用條款，把方框打勾、按同意。沒有跳出來，代表以前同意過了，直接下一步。', go: '下一步' },
      { t: '按「Create API key」', d: '進到 API Keys 頁面後，按右上角的「Create API key」。如果頁面上已經有一把金鑰，可以直接跳到下一頁的「複製」。', go: '下一步' },
      { t: '保留預設值，按「Create key」', d: '會跳出一個框，有金鑰名稱和專案。全部不用改，直接按右下角的「Create key」。如果專案清單是空的，先按「建立新專案」再試一次。', go: '下一步' },
      { t: '複製你的金鑰', d: '金鑰馬上就會出現。按旁邊的複製圖示（或點金鑰名稱、再按 Copy key）。新的金鑰是「AQ.」開頭、50 多個字，請整串複製，不要自己改。', go: '我已複製，回到軟體' },
      { t: '貼上並儲存', d: '把金鑰貼進下面的欄位（按「貼上」或在欄位裡按 Ctrl＋V），格式對了就按「儲存並啟用」。', go: '儲存並啟用' }
    ];
    let i = -1;
    const host = document.createElement('div');
    host.id = 'keyGuide';
    host.innerHTML = '<div class="drawer-bg"></div><div class="kg-dlg" role="dialog" aria-modal="true" aria-labelledby="kgT"><div class="kg-body"></div></div>';
    document.body.appendChild(host);
    const body = host.querySelector('.kg-body');
    const close = () => { document.removeEventListener('keydown', onKey); host.remove(); if (i >= STEPS.length && onDone) onDone(); else if (fromEl && fromEl.isConnected) fromEl.focus(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    host.querySelector('.drawer-bg').onclick = close;
    const faq = `<details class="kg-faq"><summary>常見問題</summary>
      <p><b>按鈕按不下去？</b>等網頁完全載入，或重新整理一次再試。</p>
      <p><b>貼上後說格式不對？</b>金鑰應該是「AQ.」或「AIza」開頭。回 Google 頁面重新整串複製，不要漏字、不要多空白。</p>
      <p><b>儲存了但測試連線失敗？</b>多半是複製不完整，回到「複製你的金鑰」那一步重新複製；或過幾分鐘再試（免費版每天有用量上限）。</p>
      <p><b>金鑰安全嗎？</b>金鑰只存在你自己這台電腦，畫面上只顯示最後 4 碼，也不會被匯出。弄丟了隨時可以回 Google 重新產生。</p></details>`;
    const top = (label) => `<div class="kg-top"><span class="kg-step">${label}</span><button type="button" class="x-btn" id="kgX" aria-label="關閉">${I.x}</button></div>`;
    const bar = () => `<div class="kg-prog" aria-hidden="true">${STEPS.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('')}</div>`;
    const render = () => {
      if (i === -1) {
        body.innerHTML = `${top('免費申請 Gemini 金鑰')}<h2 id="kgT">免費申請 Gemini 金鑰（約 3 分鐘）</h2>
          <p class="kg-d">這把金鑰用來打開 AI 學習教練，由 Google 免費提供，不需要信用卡。接下來會帶你打開 Google 官方網站，拿到金鑰後回到這裡貼上就好。</p>
          <p class="kg-d">共 7 步，每一步都有圖。免費版每天有用量上限，用完軟體會自動改用離線內容。</p>
          ${ai && ai.configured ? `<p class="kg-note">你已經設定過金鑰（最後 4 碼 ${esc(String(ai.key_hint || '').slice(-4))}）。照著做到最後按儲存，會換成新的金鑰。</p>` : ''}
          <div class="kg-act"><button type="button" class="v2-btn go" id="kgGo">開始申請</button><button type="button" class="v2-btn" id="kgNo">先不要</button></div>${faq}`;
      } else if (i < STEPS.length) {
        const st = STEPS[i];
        const last = i === STEPS.length - 1;
        body.innerHTML = `${top(`步驟 ${i + 1}／${STEPS.length}`)}${bar()}<h2 id="kgT">${esc(st.t)}</h2>${kgArt(i + 1)}<p class="kg-d">${esc(st.d)}</p>
          ${last ? `<div class="kg-field"><label for="kgKey" class="v2-label">貼上你的金鑰</label><div class="kg-row"><input id="kgKey" class="v2-input" type="password" autocomplete="off" spellcheck="false" placeholder="AQ. 開頭的金鑰"><button type="button" class="v2-btn small" id="kgPaste">貼上</button><button type="button" class="v2-btn small" id="kgShow" aria-pressed="false">顯示</button></div><p class="kg-chk-msg" id="kgMsg" role="status"></p></div>` : ''}
          <div class="kg-act"><button type="button" class="v2-btn go" id="kgGo">${esc(st.go)}</button>${st.alt ? `<button type="button" class="v2-btn" id="kgAlt">${esc(st.alt)}</button>` : ''}<button type="button" class="v2-btn ghost" id="kgBack">上一步</button></div>${last ? faq : ''}`;
      } else {
        body.innerHTML = `${top('完成')}<h2 id="kgT">設定成功！</h2><p class="kg-d">金鑰已經存好，也測試連線成功。AI 學習教練現在可以陪你練習了：答錯時一步步引導你、講考點時扮學生追問、幫你編口訣。</p>
          <div class="kg-act"><button type="button" class="v2-btn go" id="kgGo">開始學習</button><button type="button" class="v2-btn" id="kgNo">留在附錄</button></div>`;
      }
      host.querySelector('#kgX').onclick = close;
      const no = host.querySelector('#kgNo'); if (no) no.onclick = close;
      const back = host.querySelector('#kgBack'); if (back) back.onclick = () => { i -= 1; render(); };
      const alt = host.querySelector('#kgAlt'); if (alt) alt.onclick = () => { i += 1; render(); };
      const go = host.querySelector('#kgGo');
      if (i === 0) go.onclick = () => { window.open(KG_URL, '_blank', 'noopener'); i += 1; render(); };
      else if (i === STEPS.length - 1) {
        const inp = host.querySelector('#kgKey'), msg = host.querySelector('#kgMsg');
        const check = () => {
          const k = inp.value.replace(/\s+/g, '');
          if (!k) { msg.textContent = ''; msg.className = 'kg-chk-msg'; return; }
          const ok = kgLooksOk(k);
          msg.textContent = ok ? `格式正確（${k.slice(0, 3)} 開頭，${k.length} 個字）` : '看起來不完整：金鑰應該是「AQ.」或「AIza」開頭的一整串。回上一步重新複製看看。';
          msg.className = 'kg-chk-msg ' + (ok ? 'ok' : 'bad');
        };
        inp.addEventListener('input', check);
        host.querySelector('#kgPaste').onclick = async () => {
          try { inp.value = (await navigator.clipboard.readText()).trim(); check(); inp.focus(); }
          catch (e) { msg.textContent = '沒辦法自動貼上，請點一下欄位，再按 Ctrl＋V。'; msg.className = 'kg-chk-msg'; inp.focus(); }
        };
        host.querySelector('#kgShow').onclick = (e) => { const on = inp.type === 'password'; inp.type = on ? 'text' : 'password'; e.currentTarget.textContent = on ? '隱藏' : '顯示'; e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false'); };
        go.onclick = async () => {
          const k = inp.value.replace(/\s+/g, '');
          if (!k) { msg.textContent = '還沒貼上金鑰。'; msg.className = 'kg-chk-msg bad'; inp.focus(); return; }
          if (!kgLooksOk(k)) { check(); inp.focus(); return; }
          go.disabled = true; msg.textContent = '儲存並測試連線中…'; msg.className = 'kg-chk-msg';
          try {
            await api('POST', '/api/ai/settings', { key: k, enabled: true });
            const r = await api('POST', '/api/ai/test', {});
            await refreshAI();
            if (r && r.ok) { i += 1; render(); return; }
            msg.textContent = '金鑰已存好，但測試連線沒成功：' + ((r && r.reason) || '原因不明') + '。可以回上一步重新複製，或過幾分鐘再到附錄按「測試連線」。';
            msg.className = 'kg-chk-msg bad';
          } catch (e) { msg.textContent = '儲存失敗：' + e.message; msg.className = 'kg-chk-msg bad'; }
          go.disabled = false;
        };
      } else if (i >= STEPS.length) go.onclick = () => { close(); T.goto('dashboard'); };
      else go.onclick = () => { i += 1; render(); };
      const f = host.querySelector(i === STEPS.length - 1 ? '#kgKey' : '#kgGo'); if (f) f.focus();
    };
    render();
  }

  Object.assign(V2, { renderAppendix });
})();
