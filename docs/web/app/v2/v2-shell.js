/*
 * v2-shell.js — 領隊考試通 v2 介面：偏好設定、品牌色、桌面標題列、右上角視窗按鈕、「更新」按鈕、背景
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};

  const T = window.T;
  const V = window.VIEWS = window.VIEWS || {};
  const esc = T.esc;
  const api = (m, u, b) => T.api(m, u, b);

  document.body.classList.add('v2');
  // 新手引導改由主線本身帶領：不再彈出舊版導覽
  try { localStorage.setItem('tle_onboarding_done_v19', '1'); } catch (e) { /* 受限環境略過 */ }

  /* ---------- 介面偏好（只存 localStorage） ---------- */
  const PK = 'tle_v2_prefs';
  const prefs = (() => { try { return Object.assign({ rail: false, solid: false }, JSON.parse(localStorage.getItem(PK) || '{}')); } catch (e) { return { rail: false, solid: false }; } })();
  function savePrefs() { try { localStorage.setItem(PK, JSON.stringify(prefs)); } catch (e) { /* 略過 */ } }
  function applyPrefs() {
    document.body.classList.toggle('rail-open', !!prefs.rail);
    if (prefs.solid) document.documentElement.setAttribute('data-solid', '1'); else document.documentElement.removeAttribute('data-solid');
  }
  applyPrefs();

  /* 舊版 setBrand 會把青綠色寫進 html 行內樣式；v2 改寫回新主色（品牌名稱照舊） */
  const prevSetBrand = T.setBrand.bind(T);
  T.setBrand = function (brand) {
    prevSetBrand(brand);
    const r = document.documentElement.style;
    // 12-10：改成跟著 --o 走（電腦版 --o 就是 #F05A28，結果一樣；手機版換配色時舊畫面也跟著換）
    r.setProperty('--primary', 'var(--o, #F05A28)');
    r.setProperty('--primary-soft', 'var(--o-soft, rgba(240, 90, 40, .12))');
    r.setProperty('--accent', 'var(--o, #F05A28)');
    r.setProperty('--accent-soft', 'var(--o-soft, rgba(240, 90, 40, .10))');
  };

  /* ---------- 桌面版（Electron）：無邊框視窗，自己畫標題列 ---------- */
  if (/Electron/i.test(navigator.userAgent) && !document.querySelector('.v2-titlebar')) {
    document.body.classList.add('is-desktop');
    const tb = document.createElement('div');
    tb.className = 'v2-titlebar';
    tb.innerHTML = '<span class="dot logo" aria-hidden="true"><img src="/app/brand/icon.svg" alt=""></span><span>考必過</span>';
    document.body.insertBefore(tb, document.body.firstChild);
  }

  /* ---------- v3.2.1 桌面版右上角視窗按鈕：平常收成三個小點，滑到右上角（或用鍵盤移到按鈕上）才展開 ---------- */
  if (window.tleWin && !document.querySelector('.win-ctl')) {
    document.body.classList.add('has-winctl');
    const SV = (d) => `<svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true" focusable="false">${d}</svg>`;
    const WIC = {
      min: SV('<path d="M0 5.5h10"/>'),
      max: SV('<rect x=".5" y=".5" width="9" height="9"/>'),
      res: SV('<path d="M2.5 2.5V.5h7v7h-2"/><rect x=".5" y="2.5" width="7" height="7"/>'),
      close: SV('<path d="M.5.5l9 9M9.5.5l-9 9"/>')
    };
    const wc = document.createElement('div');
    wc.className = 'win-ctl';
    wc.setAttribute('role', 'group');
    wc.setAttribute('aria-label', '視窗');
    wc.innerHTML = '<span class="wc-hint" aria-hidden="true"><i></i><i></i><i></i></span><div class="wc-btns">'
      + `<button type="button" class="wc-b" data-w="min" aria-label="最小化" title="最小化">${WIC.min}</button>`
      + `<button type="button" class="wc-b" data-w="max" aria-label="最大化" title="最大化">${WIC.max}</button>`
      + `<button type="button" class="wc-b wc-x" data-w="close" aria-label="關閉" title="關閉">${WIC.close}</button></div>`;
    document.body.appendChild(wc);
    let hideT = 0, touchOpen = false, swallowUntil = 0;
    const wcOpen = () => { clearTimeout(hideT); wc.classList.add('open'); };
    const wcShut = (ms) => { clearTimeout(hideT); hideT = setTimeout(() => { wc.classList.remove('open'); touchOpen = false; }, ms); };
    // 滑鼠、手寫筆懸停都算「滑過」；只有手指觸控走下面「第一下只展開」的規則
    wc.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') wcOpen(); });
    wc.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') wcShut(260); });
    // 觸控或手寫筆沒有「滑過」：第一下只展開、不會誤按到關閉；3 秒沒再點就收起
    wc.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !touchOpen) { touchOpen = true; swallowUntil = performance.now() + 600; wcOpen(); wcShut(3000); }
    });
    document.addEventListener('pointerdown', (e) => { if (touchOpen && !wc.contains(e.target)) wcShut(0); }, true);
    wc.addEventListener('click', (e) => {
      const b = e.target.closest('.wc-b');
      if (!b || performance.now() < swallowUntil) return;
      const w = b.dataset.w;
      if (w === 'min') window.tleWin.minimize();
      else if (w === 'max') window.tleWin.toggleMaximize();
      else if (w === 'close') window.tleWin.close();
    });
    window.tleWin.onState((st) => {
      const b = wc.querySelector('[data-w="max"]');
      const m = !!(st && st.maximized);
      b.innerHTML = m ? WIC.res : WIC.max;
      b.setAttribute('aria-label', m ? '還原' : '最大化');
      b.title = m ? '還原' : '最大化';
    });
  }

  /* ---------- v3.2.1「更新」按鈕：只有開發這台電腦會出現（主程式找得到打包腳本才給）。
     按下去 → 確認 → 主程式開新視窗跑「測試 → 打包 → 安裝」；測試沒過就不裝；裝好後軟體自動關閉再重開 ---------- */
  if (window.tleUpdate && !document.querySelector('.tb-upd')) {
    const UPD_STEP = (st) => {
      if (!st) return '';
      if (st.state === 'installing') return '安裝中，軟體會自動關閉再打開';
      const t = String(st.step || '');
      if (/^0\./.test(t) || /開始/.test(t)) return '準備中';
      if (/^1\./.test(t)) return '檢查題庫檔';
      if (/^2\./.test(t)) return '測試中';
      if (/^3\./.test(t)) return '打包中';
      if (/^[456]\./.test(t) || /結果/.test(t)) return '安裝中';
      return '進行中';
    };
    const isRunning = (st) => !!(st && (st.state === 'running' || st.state === 'installing') && Date.now() - Date.parse(st.at || 0) < 25 * 60 * 1000);
    // v3.9.4 線上更新（買家／朋友的電腦）：新版在背景下載好、驗過簽章才出現「有新版」；沒按的話，關閉軟體時自動裝好
    const UPD_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M12.4 1.6v3h-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const onlineUpdate = (tbar, first) => {
      let btn = null;
      const openDlg = (o) => {
        const host = document.createElement('div');
        host.id = 'updDlg';
        host.innerHTML = `<div class="drawer-bg"></div><div class="upd-dlg" role="dialog" aria-modal="true" aria-labelledby="updT" aria-describedby="updD">
          <h2 id="updT">新版 ${esc(o.version || '')} 已經下載好</h2>
          <div id="updD"><p>按「重新啟動並更新」，軟體會關掉、裝好新版再自己打開，大約半分鐘。作答紀錄不受影響。</p>
          <p>也可以先繼續用，下次關閉軟體時會自動裝好。</p></div>
          <div class="upd-act"><button type="button" class="v2-btn go" id="updGo">重新啟動並更新</button><button type="button" class="v2-btn" id="updNo">稍後</button></div></div>`;
        document.body.appendChild(host);
        const close = () => { document.removeEventListener('keydown', onKey); host.remove(); if (btn && btn.isConnected) btn.focus(); };
        const onKey = (e) => { if (e.key === 'Escape') close(); };
        document.addEventListener('keydown', onKey);
        host.querySelector('.drawer-bg').onclick = close;
        host.querySelector('#updNo').onclick = close;
        host.querySelector('#updGo').onclick = async () => {
          const go = host.querySelector('#updGo'); go.disabled = true; go.textContent = '準備安裝…';
          const r = await window.tleUpdate.installOnline().catch(() => null);
          if (!r || !r.ok) { go.disabled = false; go.textContent = '重新啟動並更新'; host.querySelector('#updD').innerHTML = '<p>這次沒辦法開始安裝，現在這一版照常可以用；關閉軟體時會再試一次。</p>'; }
        };
        host.querySelector('#updGo').focus();
      };
      const show = (o) => {
        if (btn || !o || o.state !== 'ready') return;
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tb-upd';
        btn.title = `新版 ${o.version || ''} 已下載好，按一下重新啟動並更新`;
        btn.innerHTML = UPD_SVG + '<span>有新版</span>';
        tbar.appendChild(btn);
        btn.onclick = () => openDlg(o);
      };
      show(first);
      const t = setInterval(async () => {
        if (btn) { clearInterval(t); return; }
        const i = await window.tleUpdate.info().catch(() => null);
        show(i && i.online);
      }, 60 * 1000);
    };
    window.tleUpdate.info().then((inf) => {
      const tbar = document.querySelector('.v2-titlebar');
      if (inf && !inf.available && inf.online && tbar && window.tleUpdate.installOnline) { onlineUpdate(tbar, inf.online); return; }
      if (!inf || !inf.available || !tbar) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tb-upd';
      btn.title = '測試、打包並安裝最新的開發版，裝好後軟體自動重開';
      btn.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M12.4 1.6v3h-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>更新</span>';
      const stat = document.createElement('span');
      stat.className = 'tb-upd-st';
      stat.setAttribute('role', 'status');
      tbar.appendChild(btn);
      tbar.appendChild(stat);
      let timer = 0;
      const note = (msg, kind) => {
        document.querySelectorAll('.upd-note').forEach(x => x.remove());
        const n = document.createElement('div');
        n.className = 'upd-note' + (kind ? ' ' + kind : '');
        n.setAttribute('role', kind === 'bad' ? 'alert' : 'status');
        const t = document.createElement('p'); t.textContent = msg;
        const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'v2-btn small'; ok.textContent = '知道了';
        ok.onclick = () => n.remove();
        n.append(t, ok);
        document.body.appendChild(n);
      };
      const setBusy = (st) => {
        const busy = isRunning(st);
        btn.disabled = busy;
        btn.classList.toggle('busy', busy);
        btn.querySelector('span').textContent = busy ? '更新中' : '更新';
        stat.textContent = busy ? UPD_STEP(st) : '';
        return busy;
      };
      const finish = (st) => {
        if (!st || st.seen) return;
        if (st.state === 'done') note(st.ok ? `${st.step || '已更新'}。` : `${st.step || '已安裝新版，但有項目要檢查'}；跟 Claude 說一聲就好。`, st.ok ? 'ok' : 'bad');
        else if (st.state === 'failed') note(`這次沒有更新：${st.step || '有步驟沒成功'}。跟 Claude 說一聲就好。`, 'bad');
        else if ((st.state === 'running' || st.state === 'installing') && !isRunning(st)) note(`上次的更新沒有跑完（停在「${st.step || '安裝'}」），現在用的是 ${inf.version || '原本的版本'}。再按一次「更新」就好；還是不行就跟 Claude 說一聲。`, 'bad');
        else return;
        window.tleUpdate.seen().catch(() => {});
      };
      const poll = () => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          const i2 = await window.tleUpdate.info().catch(() => null);
          const st = i2 && i2.status;
          if (setBusy(st)) poll(); else finish(st);
        }, 2000);
      };
      if (setBusy(inf.status)) poll(); else finish(inf.status);
      const confirmStart = () => {
        const host = document.createElement('div');
        host.id = 'updDlg';
        host.innerHTML = `<div class="drawer-bg"></div><div class="upd-dlg" role="dialog" aria-modal="true" aria-labelledby="updT" aria-describedby="updD">
          <h2 id="updT">更新到最新版</h2>
          <div id="updD"><p>會開一個視窗，依序「測試 → 打包 → 安裝」，大約要幾分鐘。</p>
          <p>測試沒過就不會安裝，現在這一版照常可以用。測試過了，軟體會自己關掉、裝好新版再自己打開；作答紀錄不受影響。</p></div>
          <div class="upd-act"><button type="button" class="v2-btn go" id="updGo">開始更新</button><button type="button" class="v2-btn" id="updNo">取消</button></div></div>`;
        document.body.appendChild(host);
        const close = () => { document.removeEventListener('keydown', onKey); host.remove(); if (btn.isConnected) btn.focus(); };
        const onKey = (e) => { if (e.key === 'Escape') close(); };
        document.addEventListener('keydown', onKey);
        host.querySelector('.drawer-bg').onclick = close;
        host.querySelector('#updNo').onclick = close;
        host.querySelector('#updGo').onclick = async () => {
          close();
          const r = await window.tleUpdate.start().catch((e) => ({ ok: false, message: e && e.message }));
          if (r && r.ok) { setBusy({ state: 'running', step: '開始', at: new Date().toISOString() }); poll(); }
          else if (r && r.reason === 'running') { note('已經在更新了，請看跳出來的那個視窗。', ''); poll(); }
          else note('更新沒有開始：' + ((r && r.message) || '找不到更新程式') + '。跟 Claude 說一聲就好。', 'bad');
        };
        host.querySelector('#updGo').focus();
      };
      btn.onclick = confirmStart;
    }).catch(() => {});
  }

  /* ---------- 背景光斑 ---------- */
  if (!document.querySelector('.v2-bg')) {
    const bg = document.createElement('div');
    bg.className = 'v2-bg'; bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = '<i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i><i class="b5"></i><i class="b6"></i>';
    document.body.insertBefore(bg, document.body.firstChild);
  }

  Object.assign(V2, { T, V, esc, api, prefs, savePrefs, applyPrefs });
})();
