/*
 * v2-member.js — v3.9 會員畫面：登入／免費試用 15 天、試用剩餘天數、到期鎖定、購買與授權碼
 * 會員功能沒啟用時（自用、測試）什麼都不做。
 * 樣式自己帶（不改 app.css）；沿用 app.css 的紙張與字體變數，主色橘只用在主要按鈕。
 * 不碰題庫、答案、計分；鎖定是由伺服器擋 /api/，這裡只負責畫面。
 */
(function () {
  'use strict';
  if (window.TLEMember) return;
  const S = { st: null, el: null, modal: false, view: '', tab: '', bootLocked: false, email: '', busy: false, badge: null, lastCheck: 0, pending: null, docHtml: '', docReturn: '' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 預覽環境沒有 localStorage 也沒關係 */ } } };
  const rawFetch = window.fetch.bind(window);

  async function api(method, url, body) {
    try {
      const r = await rawFetch(url, { method, cache: 'no-store', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
      const j = await r.json().catch(() => ({}));
      return j || {};
    } catch (e) { return { ok: false, message: '軟體內部連線失敗，請重新開啟軟體' }; }
  }

  // 伺服器回 402（鎖定）時，立刻顯示鎖定畫面（例如開著軟體時試用剛好到期）
  window.fetch = function () {
    return rawFetch.apply(window, arguments).then(r => {
      if (r.status === 402 && !(S.el && !S.modal)) check(true);
      return r;
    });
  };

  // ---------- 樣式 ----------
  const CSS = `
.mb-lock{position:fixed;inset:0;z-index:1500;overflow:auto;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center;padding:max(7vh,36px) 16px 40px;background:var(--paper,#ECE8E2);background-image:var(--grain,none);font-family:var(--f-ui,system-ui,sans-serif);color:var(--ink,#17120F)}
body.v2.is-desktop .mb-lock{top:40px}
.mb-lock.is-modal{background:rgba(23,18,15,.34);background-image:none}
.mb-card{position:relative;width:min(440px,100%);box-sizing:border-box;padding:30px 30px 22px;background:var(--sheet,#FBFAF7);border-radius:var(--r-page,18px);box-shadow:var(--sh-sheet,0 12px 30px -20px rgba(23,18,15,.28))}
.mb-brand{margin:0 0 20px;font-size:13.5px;color:var(--ink-2,#4A403A)}
.mb-brand b{margin-right:8px;font-size:15px;color:var(--ink,#17120F)}
.mb-card h2{margin:0 0 8px;font-size:24px;line-height:1.35;font-weight:800;letter-spacing:.01em}
.mb-lead{margin:0 0 20px;font-size:15px;line-height:1.75;color:var(--ink-2,#4A403A)}
.mb-tabs{display:flex;margin:0 0 20px;border-bottom:1px solid var(--hair-2,rgba(23,18,15,.16))}
.mb-tab{flex:1;min-height:46px;margin-bottom:-1px;padding:0 4px;border:0;border-bottom:2px solid transparent;background:none;font:inherit;font-size:15px;font-weight:700;color:var(--ink-2,#4A403A);cursor:pointer}
.mb-tab[aria-selected="true"]{color:var(--ink,#17120F);border-bottom-color:var(--ink,#17120F)}
.mb-tab:focus-visible,.mb-link:focus-visible,.mb-close:focus-visible{outline:2px solid var(--ink,#17120F);outline-offset:2px}
.mb-field{display:block;margin:0 0 14px}
.mb-field>span{display:block;margin:0 0 6px;font-size:14px;font-weight:700}
.mb-field small{display:block;margin:6px 0 0;font-size:13px;color:var(--ink-2,#4A403A)}
.mb-input{width:100%;box-sizing:border-box;min-height:48px;padding:0 14px;border-radius:12px;border:1.5px solid var(--hair-2,rgba(23,18,15,.16));background:var(--sheet,#fff);font:inherit;font-size:16px;color:var(--ink,#17120F)}
.mb-input:focus{outline:2px solid var(--ink,#17120F);outline-offset:1px}
.mb-input.mono{font-family:Consolas,"Courier New",monospace;font-size:15px}
.mb-check{display:flex;gap:10px;align-items:flex-start;margin:4px 0 18px;font-size:14px;line-height:1.65;color:var(--ink-2,#4A403A);cursor:pointer}
.mb-check input{flex:none;width:20px;height:20px;margin:2px 0 0;accent-color:var(--ink,#17120F)}
.mb-check .mb-link{min-height:0;padding:0}
.mb-wide{width:100%}
.mb-row{display:flex;gap:10px;margin-top:10px}
.mb-row .v2-btn{flex:1}
.mb-msg{min-height:22px;margin:12px 0 0;font-size:14px;line-height:1.6}
.mb-msg:empty{min-height:0;margin:0}
.mb-msg.bad{color:var(--bad,#B42318)}
.mb-msg.ok{color:var(--ok,#157A3E)}
.mb-links{display:flex;flex-wrap:wrap;gap:2px 20px;margin:14px 0 0;font-size:14px}
.mb-link{display:inline-flex;align-items:center;min-height:36px;padding:6px 0;border:0;background:none;font:inherit;color:var(--ink,#17120F);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.mb-foot{display:flex;flex-wrap:wrap;gap:0 18px;margin:20px 0 0;padding:10px 0 0;border-top:1px solid var(--hair,rgba(23,18,15,.085));font-size:13px}
.mb-foot .mb-link{color:var(--ink-2,#4A403A)}
.mb-price{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 12px;margin:0 0 6px}
.mb-price b{font-family:var(--f-num,system-ui);font-size:34px;font-weight:600;line-height:1.1}
.mb-price span{font-size:15px;color:var(--ink-2,#4A403A)}
.mb-card.is-doc{width:min(680px,100%)}
.mb-sub{margin:0 0 18px;font-size:14px;line-height:1.7;color:var(--ink-2,#4A403A)}
.mb-steps{margin:0 0 16px;padding-left:20px;font-size:14.5px;line-height:1.8}
.mb-close{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:12px;background:none;font-size:24px;line-height:1;color:var(--ink-2,#4A403A);cursor:pointer}
.mb-badge{position:fixed;right:16px;bottom:16px;z-index:70;display:flex;align-items:center;gap:12px;padding:6px 6px 6px 16px;border-radius:999px;background:var(--sheet,#FBFAF7);box-shadow:var(--sh-lift,0 18px 36px -22px rgba(23,18,15,.38));font-family:var(--f-ui,system-ui);font-size:14px;color:var(--ink,#17120F)}
.mb-badge .v2-btn{min-height:40px;padding:0 16px;font-size:14px}
.mb-doc{max-height:min(60vh,560px);overflow:auto;margin:0 0 12px;padding-right:6px;font-size:14.5px;line-height:1.8}
.mb-doc h3{margin:18px 0 6px;font-size:16px}
.mb-doc p,.mb-doc li{margin:0 0 8px}
@media (prefers-reduced-motion:no-preference){.mb-card{animation:mbIn 260ms cubic-bezier(.22,.9,.28,1) both}@keyframes mbIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}}
@media (max-width:520px){.mb-card{padding:24px 20px 18px}.mb-badge{left:12px;right:12px;justify-content:space-between}}
`;
  function ensureCss() {
    if (document.getElementById('mb-css')) return;
    const st = document.createElement('style'); st.id = 'mb-css'; st.textContent = CSS; document.head.appendChild(st);
  }

  // ---------- 畫面 ----------
  const brand = '<p class="mb-brand"><b>考必過</b>116 年外語領隊（英語）備考</p>';
  const foot = () => `<div class="mb-foot"><button type="button" class="mb-link" data-doc="terms">使用條款</button><button type="button" class="mb-link" data-doc="privacy">隱私政策</button><button type="button" class="mb-link" data-doc="refund">退款規則</button>${S.st && S.st.support_email ? `<a class="mb-link" href="mailto:${esc(S.st.support_email)}">聯絡我們：${esc(S.st.support_email)}</a>` : ''}</div>`;
  const msg = '<p class="mb-msg" role="status" aria-live="polite" id="mbMsg"></p>';
  const field = (id, label, type, extra) => `<label class="mb-field"><span>${label}</span><input class="mb-input${extra && extra.mono ? ' mono' : ''}" id="${id}" type="${type}" ${extra && extra.attrs || ''}>${extra && extra.hint ? `<small>${extra.hint}</small>` : ''}</label>`;
  const days = () => (S.st && S.st.trial_days) || 15;

  function viewAuth() {
    const tab = S.tab || (store.get('tle_member_seen') ? 'login' : 'signup');
    S.tab = tab;
    const tabs = `<div class="mb-tabs" role="tablist"><button type="button" class="mb-tab" role="tab" aria-selected="${tab === 'signup'}" data-tab="signup">免費試用 ${days()} 天</button><button type="button" class="mb-tab" role="tab" aria-selected="${tab === 'login'}" data-tab="login">登入</button></div>`;
    if (tab === 'signup') {
      return `${brand}<h2 id="mbTitle">先建立帳號，免費試用 ${days()} 天</h2><p class="mb-lead">試用期間所有功能都能用，不用先付款。作答紀錄只存在這台電腦。</p>${tabs}
<form data-act="signup" novalidate>${field('mbEmail', '電子信箱', 'email', { attrs: `autocomplete="email" required value="${esc(S.email)}"` })}${field('mbPw', '設定密碼', 'password', { attrs: 'autocomplete="new-password" minlength="8" required', hint: '至少 8 個字元' })}${field('mbNick', '暱稱（選填）', 'text', { attrs: 'autocomplete="nickname" maxlength="12"', hint: '有填的話，購買後暱稱和付款時間會顯示在官網；不想顯示就留空' })}
<label class="mb-check"><input type="checkbox" id="mbAgree"><span>我已閱讀並同意<button type="button" class="mb-link" data-doc="terms">使用條款</button>與<button type="button" class="mb-link" data-doc="privacy">隱私政策</button></span></label>
<button class="v2-btn go mb-wide" type="submit">建立帳號並開始試用</button>${msg}</form>
<div class="mb-links"><button type="button" class="mb-link" data-view="key">我有授權碼</button></div>${foot()}`;
    }
    return `${brand}<h2 id="mbTitle">登入會員</h2><p class="mb-lead">用註冊時的信箱和密碼登入。</p>${tabs}
<form data-act="login" novalidate>${field('mbEmail', '電子信箱', 'email', { attrs: `autocomplete="email" required value="${esc(S.email)}"` })}${field('mbPw', '密碼', 'password', { attrs: 'autocomplete="current-password" required' })}
<button class="v2-btn go mb-wide" type="submit">登入</button>${msg}</form>
<div class="mb-links"><button type="button" class="mb-link" data-view="recover">忘記密碼</button><button type="button" class="mb-link" data-view="key">我有授權碼</button></div>${foot()}`;
  }

  function viewRecover() {
    const sup = S.st && S.st.support_email ? esc(S.st.support_email) : '';
    return `${brand}<h2 id="mbTitle">設定新密碼</h2><p class="mb-lead">這台電腦以前用這個信箱登入過，就可以直接在這裡設新密碼。換了電腦又忘記密碼的話${sup ? `，請寫信到 ${sup}，我們幫你重設` : '，請聯絡客服'}。</p>
<form data-act="recover" novalidate>${field('mbEmail', '電子信箱', 'email', { attrs: `autocomplete="email" required value="${esc(S.email)}"` })}${field('mbPw', '新密碼', 'password', { attrs: 'autocomplete="new-password" minlength="8" required', hint: '至少 8 個字元' })}
<button class="v2-btn go mb-wide" type="submit">更新密碼並登入</button>${msg}</form>
<div class="mb-links"><button type="button" class="mb-link" data-view="auth">回到登入</button></div>${foot()}`;
  }
  function viewKey() {
    return `${brand}<h2 id="mbTitle">輸入授權碼</h2><p class="mb-lead">購買後信箱會收到一組授權碼，整串貼在下面就能解鎖。</p>
<form data-act="key" novalidate>${field('mbKey', '授權碼', 'text', { attrs: 'autocomplete="off" spellcheck="false" required', mono: true })}
<button class="v2-btn go mb-wide" type="submit">啟用授權碼</button>${msg}</form>
<div class="mb-links"><button type="button" class="mb-link" data-view="${S.st && S.st.logged_in ? 'buy' : 'auth'}">返回</button></div>${foot()}`;
  }

  function buyBody(title, lead) {
    const st = S.st || {};
    if (!st.can_buy) {
      return `${brand}<h2 id="mbTitle">${title}</h2><p class="mb-lead">${lead}</p><p class="mb-sub">線上購買還沒開放。${st.support_email ? `想繼續使用請寫信到 <a class="mb-link" href="mailto:${esc(st.support_email)}">${esc(st.support_email)}</a>。` : ''}</p>
<div class="mb-links"><button type="button" class="mb-link" data-view="key">我有授權碼</button>${st.logged_in ? '<button type="button" class="mb-link" data-act-click="logout">換一個帳號登入</button>' : ''}</div>${foot()}`;
    }
    return `${brand}<h2 id="mbTitle">${title}</h2><p class="mb-lead">${lead}</p>
<p class="mb-price"><b>${esc(st.price_label || '')}</b>${st.price_note ? `<span>${esc(st.price_note)}</span>` : ''}</p><p class="mb-sub">一次付清，不會自動續扣。可以用到 ${esc(st.paid_until_label || '')}，一組授權碼可在 2 台電腦使用。</p>
${st.logged_in
  ? `<ol class="mb-steps"><li>按「前往付款」，在瀏覽器完成付款（付款信箱就是你的會員信箱 ${esc(st.email || '')}）</li><li>付完回到這裡，通常 1 分鐘內會自動開通</li><li>沒有自動開通的話，用付款確認信裡的授權碼按「輸入授權碼」</li></ol>`
  : '<ol class="mb-steps"><li>按「前往付款」，在瀏覽器完成付款</li><li>信箱會收到一組授權碼</li><li>回到這裡按「輸入授權碼」，貼上就解鎖</li></ol>'}
<label class="mb-check"><input type="checkbox" id="mbNotice"><span>我了解這是線上提供的數位內容，付款後立即提供，依法不適用 7 天解除權；重複扣款或軟體無法使用時可以全額退款（見<button type="button" class="mb-link" data-doc="refund">退款規則</button>）。</span></label>
<button class="v2-btn go mb-wide" type="button" data-act-click="checkout" id="mbPay" disabled>前往付款</button>${msg}
<div class="mb-links"><button type="button" class="mb-link" data-view="key">輸入授權碼</button>${st.logged_in && !S.modal ? '<button type="button" class="mb-link" data-act-click="logout">換一個帳號登入</button>' : ''}</div>${foot()}`;
  }
  function viewBuy() {
    const st = S.st || {}; const r = st.reason;
    if (S.modal) return buyBody('購買完整版', `試用還有 ${esc(st.days_left)} 天。現在購買，試用期間的紀錄都會接著用。`);
    if (r === 'expired') return buyBody('這一版的使用期限已到', '你的作答紀錄、錯題和單詞本都還在這台電腦上。');
    if (r === 'key_invalid') return buyBody('授權碼已經失效', '這組授權碼已被取消（例如已退款）。如果你認為有誤，請寫信給我們。');
    return buyBody(`${days()} 天試用已經結束`, '你的作答紀錄、錯題和單詞本都還在這台電腦上，購買後會接著用。');
  }
  function viewNotice() {
    const st = S.st || {}; const r = st.reason;
    const T = {
      need_online: ['請連上網路確認會員狀態', '軟體需要偶爾連上網路確認會員資格（購買後 30 天內離線都能用）。連上網路後按「重新確認」。'],
      clock: ['電腦的日期好像不對', '電腦目前的日期比上次使用時還早。請把電腦的日期和時間調回正確，再按「重新確認」。'],
      device_limit: ['這個帳號已在 2 台電腦上使用', `為了避免帳號被多人共用，一個帳號最多在 2 台電腦使用（舊電腦 90 天沒用會自動釋出）。${st.support_email ? `換電腦需要協助請寫信到 ${esc(st.support_email)}。` : ''}`]
    }[r] || ['暫時無法確認會員狀態', '請稍後再按「重新確認」。'];
    return `${brand}<h2 id="mbTitle">${T[0]}</h2><p class="mb-lead">${T[1]}</p>
<button class="v2-btn go mb-wide" type="button" data-act-click="recheck">重新確認</button>${msg}
<div class="mb-links">${st.logged_in ? '<button type="button" class="mb-link" data-act-click="logout">換一個帳號登入</button>' : ''}<button type="button" class="mb-link" data-view="key">我有授權碼</button></div>${foot()}`;
  }

  function pickView() {
    const st = S.st || {};
    if (S.modal) return S.view || 'buy';
    if (S.view && ['recover', 'key', 'auth', 'doc'].includes(S.view)) return S.view;
    if (st.reason === 'login') return 'auth';
    if (['trial_ended', 'expired', 'key_invalid'].includes(st.reason)) return 'buy';
    return 'notice';
  }
  function render() {
    ensureCss();
    if (!S.el) {
      S.el = document.createElement('div');
      S.el.className = 'mb-lock';
      S.el.setAttribute('role', 'dialog'); S.el.setAttribute('aria-modal', 'true'); S.el.setAttribute('aria-labelledby', 'mbTitle');
      S.el.addEventListener('click', onClick); S.el.addEventListener('submit', onSubmit); S.el.addEventListener('change', onChange);
      S.el.addEventListener('keydown', e => { if (e.key === 'Escape' && S.modal) close(); });
      document.body.appendChild(S.el);
      setInert(true);
    }
    S.el.classList.toggle('is-modal', S.modal);
    const v = pickView();
    const html = v === 'auth' ? viewAuth() : v === 'recover' ? viewRecover() : v === 'key' ? viewKey() : v === 'buy' ? viewBuy() : v === 'doc' ? S.docHtml : viewNotice();
    S.el.innerHTML = `<div class="mb-card${v === 'doc' ? ' is-doc' : ''}">${S.modal ? '<button type="button" class="mb-close" aria-label="關閉" data-act-click="close">×</button>' : ''}${html}</div>`;
    const first = Array.from(S.el.querySelectorAll('.mb-input')).find(i => !i.value) || S.el.querySelector('.mb-input') || S.el.querySelector('input[type=checkbox]') || S.el.querySelector('button.go:not([disabled])') || S.el.querySelector('button');
    if (first && v !== 'doc') setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (e) { /* 舊版瀏覽器 */ } }, 30);
  }
  function setInert(on) {
    for (const n of Array.from(document.body.children)) {
      if (n === S.el || n.classList.contains('v2-titlebar') || n.classList.contains('win-ctl') || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') continue;
      if (on) { if (!n.inert) { n.inert = true; n.dataset.mbInert = '1'; } } else if (n.dataset.mbInert) { n.inert = false; delete n.dataset.mbInert; }
    }
  }
  function close() {
    if (!S.el) return;
    setInert(false); S.el.remove(); S.el = null; S.modal = false; S.view = '';
  }
  function say(text, kind) { const m = S.el && S.el.querySelector('#mbMsg'); if (m) { m.textContent = text || ''; m.className = 'mb-msg' + (kind ? ' ' + kind : ''); } }
  function busy(on, form) {
    S.busy = on;
    const btn = (form || S.el || document).querySelector('button.go'); if (btn) { btn.disabled = on; btn.setAttribute('aria-busy', on ? 'true' : 'false'); }
  }
  const val = id => { const n = S.el && S.el.querySelector('#' + id); return n ? n.value : ''; };

  // ---------- 動作 ----------
  function after(r) {
    if (r && r.status) S.st = r.status;
    if (S.st && !S.st.locked) {
      store.set('tle_member_seen', '1');
      if (S.bootLocked) { location.reload(); return true; } // 開機時就被鎖：重新載入讓各功能正常啟動
      close(); badge(); return true;
    }
    return false;
  }
  async function onSubmit(e) {
    e.preventDefault(); if (S.busy) return;
    const form = e.target; const act = form.dataset.act;
    S.email = val('mbEmail').trim() || S.email;
    let r;
    busy(true, form); say('處理中…');
    if (act === 'signup') {
      if (!S.el.querySelector('#mbAgree').checked) { busy(false, form); return say('請先勾選同意使用條款與隱私政策', 'bad'); }
      r = await api('POST', '/api/member/signup', { email: S.email, password: val('mbPw'), nickname: val('mbNick').trim(), agree: true });
    } else if (act === 'login') r = await api('POST', '/api/member/login', { email: S.email, password: val('mbPw') });
    else if (act === 'recover') r = await api('POST', '/api/member/recover', { email: S.email, password: val('mbPw') });
    else if (act === 'key') r = await api('POST', '/api/member/key', { key: val('mbKey').trim() });
    busy(false, form);
    if (!r || !r.ok) return say((r && r.message) || '沒有成功，請再試一次', 'bad');
    if (act === 'recover' && r.relogin) { S.tab = 'login'; S.view = 'auth'; render(); return say(r.message, 'ok'); }
    if (after(r)) return;
    if (r.need_confirm) { S.tab = 'login'; S.view = 'auth'; render(); return say(r.message, 'ok'); }
    S.view = ''; render();
    if (r.message) say(r.message, 'ok');
  }
  async function onClick(e) {
    const t = e.target.closest('button, a'); if (!t || !S.el.contains(t)) return;
    if (t.dataset.tab) { S.email = val('mbEmail').trim() || S.email; S.tab = t.dataset.tab; S.view = 'auth'; render(); return; }
    if (t.dataset.view) { S.email = val('mbEmail').trim() || S.email; S.view = t.dataset.view; render(); return; }
    if (t.dataset.doc) { e.preventDefault(); return openDoc(t.dataset.doc); }
    const a = t.dataset.actClick; if (!a) return;
    if (a === 'close') return close();
    if (a === 'docback') { S.view = S.docReturn || ''; render(); return; }
    if (a === 'logout') { await api('POST', '/api/member/logout'); const st = await api('GET', '/api/member/status'); S.st = st; S.modal = false; S.view = 'auth'; S.tab = 'login'; badge(); if (!st.locked) return close(); return render(); }
    if (a === 'recheck') { busy(true); say('確認中…'); const st = await api('GET', '/api/member/status?refresh=1'); busy(false); S.st = st; if (after({ status: st })) return; render(); return say(st.offline ? '還是連不上，請確認網路' : '', st.offline ? 'bad' : ''); }
    if (a === 'checkout') {
      const r = await api('GET', '/api/member/checkout');
      if (!r.ok || !r.url) return say(r.message || '暫時無法開啟付款頁', 'bad');
      window.open(r.url, '_blank', 'noopener');
      if (S.st && S.st.logged_in) { watchPayment(); say('已在瀏覽器開啟付款頁。付款完成後回到這裡，會自動開通（通常 1 分鐘內）。', 'ok'); }
      else say('已在瀏覽器開啟付款頁。付款後信箱會收到授權碼，再按下面的「輸入授權碼」。', 'ok');
    }
  }
  // v3.9.7 付款後自動開通：Freemius 付款通知寫進 Supabase 後，會員狀態變成已購買。
  // 按「前往付款」後 30 分鐘內，每 10 秒、以及回到這個視窗時，向雲端重新確認一次。
  function watchPayment() {
    S.payUntil = Date.now() + 30 * 60 * 1000;
    if (S.payTimer) return;
    const stop = () => { clearInterval(S.payTimer); S.payTimer = null; window.removeEventListener('focus', tick); };
    async function tick() {
      if (Date.now() > S.payUntil) return stop();
      if (S.payBusy) return; S.payBusy = true;
      try {
        const st = await api('GET', '/api/member/status?refresh=1');
        if (st && st.active && !st.locked && st.plan === 'paid') {
          stop(); S.st = st; badge();
          store.set('tle_member_seen', '1');
          if (S.bootLocked) { location.reload(); return; }
          if (S.el) close();
          try { if (window.T && window.T.toast) window.T.toast('已開通完整版，謝謝你的支持！', 'ok'); } catch (e) { /* 沒有提示也沒關係 */ }
        }
      } catch (e) { /* 網路不穩就下一次再試 */ } finally { S.payBusy = false; }
    }
    S.payTimer = setInterval(tick, 10000);
    window.addEventListener('focus', tick);
  }
  function onChange(e) {
    if (e.target.id === 'mbNotice') { const b = S.el.querySelector('#mbPay'); if (b) b.disabled = !e.target.checked; }
  }
  async function openDoc(name) {
    S.docReturn = pickView() === 'doc' ? S.docReturn : (S.view || '');
    let html = '';
    try {
      const r = await rawFetch('/app/legal/' + name + '.html', { cache: 'no-store' });
      const t = await r.text();
      const m = t.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
      html = m ? m[1] : '';
    } catch (e) { html = ''; }
    if (!html) html = '<p>文件暫時打不開，請稍後再試。</p>';
    const st = S.st || {}; const fill = v => esc(v || '（待補）');
    html = html.replace(/\{\{operator\}\}/g, fill(st.operator_name)).replace(/\{\{support_email\}\}/g, fill(st.support_email))
      .replace(/\{\{price\}\}/g, fill(st.price_label ? st.price_label + (st.price_note ? '（' + st.price_note + '）' : '') : '')).replace(/\{\{paid_until\}\}/g, fill(st.paid_until_label))
      .replace(/\{\{db_region\}\}/g, fill(st.db_region)).replace(/\{\{effective\}\}/g, fill(st.terms_version));
    S.docHtml = `<div class="mb-doc" tabindex="0">${html}</div><button class="v2-btn mb-wide" type="button" data-act-click="docback">返回</button>`;
    S.view = 'doc'; render();
    const d = S.el.querySelector('.mb-doc'); if (d) d.focus({ preventScroll: true });
  }

  // ---------- 試用剩餘天數 ----------
  function badge() {
    const st = S.st || {};
    const want = st.active && !st.locked && st.plan === 'trial';
    if (!want) { if (S.badge) { S.badge.remove(); S.badge = null; } return; }
    ensureCss();
    if (!S.badge) {
      S.badge = document.createElement('div'); S.badge.className = 'mb-badge';
      S.badge.addEventListener('click', e => { if (e.target.closest('button')) { S.modal = true; S.view = 'buy'; render(); } });
      document.body.appendChild(S.badge);
    }
    S.badge.innerHTML = `<span>試用還有 <b class="num">${esc(st.days_left)}</b> 天</span><button type="button" class="v2-btn go">購買完整版</button>`;
  }

  // ---------- 啟動與定時確認 ----------
  function check(refresh) {
    if (S.pending) return S.pending;
    const t = Date.now(); if (!refresh && t - S.lastCheck < 20000) return Promise.resolve(); S.lastCheck = t;
    S.pending = api('GET', '/api/member/status' + (refresh ? '?refresh=1' : '')).then(st => {
      if (!st || !st.active) { S.st = st; badge(); if (S.el && !S.modal) close(); return; }
      S.st = st;
      if (st.locked) {
        // 鎖住時各功能的資料都載入失敗；解鎖後重新載入整頁，讓它們正常啟動
        if (!S.el || S.modal) { S.modal = false; S.view = ''; S.bootLocked = true; render(); }
      } else if (S.el && !S.modal) after({ status: st });
      badge();
    }).finally(() => { S.pending = null; });
    return S.pending;
  }
  // v3.9.4 設定頁「帳號與購買」也會用：open('auth', 'signup') 登入或註冊、open('buy') 購買、open('key') 輸入授權碼
  window.TLEMember = { open(view, tab) { S.modal = true; S.view = ['auth', 'buy', 'key'].includes(view) ? view : ((S.st && S.st.plan === 'trial') ? 'buy' : 'key'); if (tab) S.tab = tab; render(); }, check, status: () => S.st };
  const start = () => check(false);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  setInterval(() => check(false), 5 * 60 * 1000);
})();
