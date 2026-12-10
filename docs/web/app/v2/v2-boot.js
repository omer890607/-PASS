/*
 * v2-boot.js — 領隊考試通 v2 介面：退場舊功能導向、錯誤紀錄、單詞本、畫面註冊（最後載入；錯題本在 v2-mloop.js）
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const I = V2.I;
  const MASTER_N = V2.MASTER_N;
  const SUBJ = V2.SUBJ;
  const T = V2.T;
  const V = V2.V;
  const WB = V2.WB;
  const api = (...a) => V2.api(...a);
  const esc = V2.esc;
  const renderAppendix = (...a) => V2.renderAppendix(...a);
  const renderChapter = (...a) => V2.renderChapter(...a);
  const renderLibrary = (...a) => V2.renderLibrary(...a);
  const renderMockResult = (...a) => V2.renderMockResult(...a);
  const renderPath = (...a) => V2.renderPath(...a);
  const renderProgress = (...a) => V2.renderProgress(...a);
  const renderRun = (...a) => V2.renderRun(...a);

  /* ---------- 精簡：和清華主線重複的舊功能退場（程式檔移到 _dev/_retired；舊連結自動導向新畫面） ---------- */
  const RETIRED = {
    plan: 'dashboard',            // 學習計畫 → 今日路徑
    sprint: 'dashboard',          // 考前衝刺 → 今日路徑（考前 30 天自動切換）
    roadmap: 'dashboard',         // 備考路線圖 → 今日路徑＋章節地圖
    autopilot: 'dashboard',       // 自動駕駛 → 今日路徑（系統決定下一步）
    'dashboard-classic': 'dashboard', 'home-v19': 'dashboard',
    more: 'v2-appendix', 'analytics-hub': 'diagnose', 'system-hub': 'settings19',
    readingbank: 'v2-progress',   // 逐題導讀 → 已併入每題答後的「原文解析」
    kps: 'v2-progress'            // 知識點庫 → 我的進度的章節地圖
  };
  T.addRedirect((name) => (RETIRED[name] ? { name: RETIRED[name], param: undefined } : null));
  function stripRetired(rootEl) {
    Object.keys(RETIRED).forEach(id => rootEl.querySelectorAll('[data-goto="' + id + '"]:not(.chip), [data-go="' + id + '"]').forEach(el => el.remove()));
  }
  const viewEl = document.getElementById('view');
  if (viewEl && window.MutationObserver) new MutationObserver(() => stripRetired(viewEl)).observe(viewEl, { childList: true, subtree: true });

  /* 錯誤回報：畫面上的程式錯誤寫進本機錯誤紀錄（每次開啟最多 20 筆；被略過的換頁轉場不算錯誤） */
  (function () {
    let sent = 0;
    const report = (msg, where, stack) => {
      if (sent >= 20 || !msg) return; sent++;
      try { fetch('/api/v2/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ msg: String(msg).slice(0, 400), where: String(where || '').slice(0, 200), stack: String(stack || '').slice(0, 1500), view: V2.view() || '' }), keepalive: true }).catch(() => {}); } catch (e) { /* 略過 */ }
    };
    window.addEventListener('error', e => report(e.message, (e.filename || '').replace(location.origin, '') + ':' + e.lineno, e.error && e.error.stack));
    window.addEventListener('unhandledrejection', e => { const r = e.reason || {}; if (r.name === 'AbortError' || /Transition was skipped|transition was aborted/i.test(String(r.message || ''))) return; report(r.message || String(r), 'promise', r.stack); });
  })();

  /* 入境章共用的油墨質感濾鏡（全頁只放一份） */
  if (window.TLEStamp && !document.getElementById('tleInkDefs')) { const dv = document.createElement('div'); dv.id = 'tleInkDefs'; dv.innerHTML = TLEStamp.defs(); document.body.appendChild(dv); }

  /* ---------- 註冊視圖 ---------- */
  V.dashboard = { id: 'dashboard', label: '今日路徑', icon: '', render: renderPath };

  /* ================= 錯題本練習（正式作答；錯題本畫面在 v2-mloop.js） ================= */
  async function startMistakeTrain(subject) {
    let r;
    try { r = await api('GET', '/api/v2/mistakes/train?n=10' + (subject ? '&subject=' + encodeURIComponent(subject) : '')); } catch (e) { T.toast(e.message, 'err'); return; }
    if (!r.ids.length) { T.toast('錯題本已經清空了'); return; }
    T.goto('v2-run', { step: 'mistakes', title: '錯題本訓練', ids: r.ids, subject });
  }
  const SUBJ_TABS = [['', '全部'], ['practice', '實務'], ['law', '法規'], ['resources', '觀光資源'], ['english', '英語']];
  function checkBtn(on, label, attrs) {
    return `<button type="button" class="mk-check${on ? ' on' : ''}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${esc(label)}" title="${on ? '已熟（點一下取消）' : '標為已熟'}" ${attrs}>${I.check.replace('<svg', '<svg width="18" height="18"')}</button>`;
  }
  // 12-09：錯題本畫面改成錯題循環（v2-mloop.js）；這裡只留錯題本練習的入口

  /* ================= v2.3 單詞本（訓練＋已熟打勾） ================= */
  async function renderWordbook(root) {
    root.innerHTML = `<div class="v2-skel" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    let d;
    try { d = await api('GET', '/api/v2/wordbook'); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">載入失敗：${esc(e.message)}</div></div>`; return; }
    function rowHtml(w) {
      const zh = w.zh && w.zh.glosses ? w.zh.glosses.slice(0, 2).join('；') : '（離線字典查不到，可在題目裡看英文解釋）';
      const sent = (w.contexts || []).map(c => c.sentence).filter(Boolean)[0] || '';
      const st = w.quiz_stats || {};
      const meta = w.mastered ? '已熟' : `連續答對 ${w.streak}/${w.need}`;
      return `<div class="mk-row v2x-wbrow${w.mastered ? ' done' : ''}">
        ${checkBtn(w.mastered, (w.mastered ? '取消已熟：' : '標為已熟：') + w.word, `data-wmaster="${esc(w.word)}"`)}
        <div class="mk-main"><p class="v2x-wbword"><b lang="en">${esc(w.word)}</b>${w.zh && w.zh.phonetic ? `<span class="v2x-wbph">/${esc(w.zh.phonetic)}/</span>` : ''}${V2.sayBtn(w.word, 'en-GB', '聽 ' + w.word + ' 的發音')}</p>
          <span class="v2x-wbzh">${esc(zh)}</span>
          ${sent ? `<span class="mk-meta v2x-wbsent" lang="en">${esc(sent.length > 140 ? sent.slice(0, 140) + '…' : sent)}</span>` : ''}
          <span class="mk-meta">${esc(meta)}${st.attempts ? `・答對 ${st.correct}/${st.attempts}` : '・還沒練過'}</span></div>
        <button type="button" class="x-btn" data-wdel="${esc(w.word)}" aria-label="從單詞本移除 ${esc(w.word)}" title="移除">${I.x}</button></div>`;
    }
    function paint() {
      const learning = d.items.filter(w => !w.mastered), done = d.items.filter(w => w.mastered);
      root.innerHTML = `<div class="v2-wrap">
        <div class="v2-head"><div><p class="v2-sub">在英語題點字就會收進來；同一個字連續答對 ${d.need} 次會自動打勾，也可以自己打勾</p><h1 class="v2-h1">單詞本</h1></div></div>
        <section class="g-card o-card mk-hero"><div><span class="v2x-chip">還沒熟 ${learning.length} 個・已熟 ${done.length} 個</span>
          <h2>${learning.length ? '把收藏的字練到熟' : (d.total ? '收藏的字都打勾了' : '單詞本還是空的')}</h2>
          <p>${d.total ? '一次 10 個：看英文選中文、或在收藏時的原句裡選出空格的字。打勾的字排到最下面、不再抽考。' : '做英語題時，不認識的字點一下就會收進來。'}</p></div>
          ${learning.length ? `<button type="button" class="v2-btn white go" id="wbTrain">開始訓練</button>` : ''}</section>
        ${learning.length ? `<section class="g-card mk-list" aria-label="還沒熟的單字">${learning.map(rowHtml).join('')}</section>` : ''}
        ${done.length ? `<h2 class="v2-h2 mk-sep">已熟（${done.length}）</h2><section class="g-card mk-list" aria-label="已熟的單字">${done.map(rowHtml).join('')}</section>` : ''}
      </div>`;
      const tr = root.querySelector('#wbTrain'); if (tr) tr.onclick = () => T.goto('v2-wbtrain');
      root.querySelectorAll('[data-wmaster]').forEach(b => { b.onclick = async () => {
        const word = b.dataset.wmaster; const w = d.items.find(y => y.word === word); const on = !w.mastered;
        b.disabled = true;
        try { await api('POST', '/api/v2/wordbook/master', { word, on }); w.mastered = on; if (!on) w.streak = 0; }
        catch (e) { T.toast(e.message, 'err'); b.disabled = false; return; }
        d.items.sort((a, c) => a.mastered - c.mastered);
        T.toast(on ? '已打勾，排到最下面' : '已取消，回到還沒熟');
        paint();
      }; });
      root.querySelectorAll('[data-wdel]').forEach(b => { b.onclick = async () => {
        const word = b.dataset.wdel;
        try { await api('POST', '/api/wordbook/remove', { word }); } catch (e) { T.toast(e.message, 'err'); return; }
        d.items = d.items.filter(w => w.word !== word); d.total--; WB.set.delete(word);
        T.toast('已移除 ' + word); paint();
      }; });
    }
    paint();
  }

  async function renderWbTrain(root) {
    root.innerHTML = `<div class="v2-skel narrow" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    let d;
    try { d = await api('GET', '/api/v2/wordbook/train?n=10'); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card">載入失敗：${esc(e.message)}</div></div>`; return; }
    const items = d.items || [];
    root.innerHTML = `<div class="v2-wrap narrow" id="wtWrap"></div>`;
    const wrap = root.querySelector('#wtWrap');
    if (!items.length) {
      wrap.innerHTML = `<section class="g-card"><h2 class="v2-h2">現在沒有可以練的字</h2><p class="v2-sub">還沒熟的字太少，或離線字典查不到中文。多收藏幾個字再來。</p><div class="q-foot"><span></span><button type="button" class="v2-btn go" id="wtBack">回單詞本</button></div></section>`;
      wrap.querySelector('#wtBack').onclick = () => T.goto('wordbook'); return;
    }
    let i = 0, picked = null, resp = null; const results = [];
    const header = () => `<div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">單詞本訓練</div><b style="font-size:18px">第 ${Math.min(i + 1, items.length)} / ${items.length} 個</b></div><button type="button" class="x-btn" aria-label="回單詞本" onclick="T.goto('wordbook')">${I.x}</button></div><div class="v2x-bar"><i style="--p:${(Math.round(i / items.length * 100)) / 100}"></i></div></div>`;
    function paint(fx) {
      if (i >= items.length) return done();
      const it = items[i]; const isMeaning = it.mode === 'meaning';
      const answer = resp ? resp.answer : null;
      const opts = it.options.map((o, k) => {
        const key = 'ABCD'[k];
        if (!resp) return `<button type="button" class="opt2" data-o="${k}"><span class="k">${key}</span><span class="tx"${isMeaning ? '' : ' lang="en"'}>${esc(o)}</span><span class="tg"></span></button>`;
        const cls = o === answer ? ' right' : (o === picked ? ' wrong' : ' dim');
        return `<div class="opt2${cls}"><span class="k">${key}</span><span class="tx"${isMeaning ? '' : ' lang="en"'}>${esc(o)}</span><span class="tg">${o === answer ? '正確答案' : (o === picked ? '你的選擇' : '')}</span></div>`;
      }).join('');
      let after = '';
      if (resp) {
        const zh = resp.zh && resp.zh.glosses ? resp.zh.glosses.slice(0, 3).join('；') : '';
        after = `<section class="g-card" style="display:flex;flex-direction:column;gap:14px"><div class="v2x-verdict ${resp.ok ? 'ok' : 'bad'}">${resp.ok ? '答對了' : '答錯了'}<span>${resp.auto_mastered ? `連續答對 ${resp.need} 次，已自動打勾、排到最下面` : (resp.ok ? `連續答對 ${resp.streak}/${resp.need}` : '連續答對歸零，下一輪再練')}</span></div>
          <p class="v2x-wbword"><b lang="en">${esc(it.word)}</b>${resp.zh && resp.zh.phonetic ? `<span class="v2x-wbph">/${esc(resp.zh.phonetic)}/</span>` : ''}${V2.sayBtn(it.word, 'en-GB', '聽 ' + it.word + ' 的發音')}</p>${zh ? `<span class="v2x-wbzh">${esc(zh)}</span>` : ''}
          <div class="q-foot"><span class="kbd">Enter 繼續</span><button type="button" class="v2-btn go" id="wtNext">繼續</button></div></section>`;
      }
      wrap.innerHTML = header() + `<section class="g-card read"><div class="v2x-q-meta"><span>${isMeaning ? '看英文，選出中文意思' : '收藏時的原句：選出空格的字'}</span></div>
        ${isMeaning ? `<p class="v2x-wtword" lang="en">${esc(it.prompt)}${it.phonetic ? `<span class="v2x-wbph">/${esc(it.phonetic)}/</span>` : ''}${V2.sayBtn(it.prompt, 'en-GB', '聽發音')}</p>` : `<p class="q-stem" lang="en">${esc(it.prompt)}</p>`}
        <div class="opts" role="group" aria-label="選項">${opts}</div></section>${after}`;
      if (fx && resp) {
        wrap.querySelectorAll('.opt2.right').forEach(el => el.classList.add('fx-pop'));
        wrap.querySelectorAll('.opt2.wrong').forEach(el => el.classList.add('fx-shake'));
        const v = wrap.querySelector('.v2x-verdict'); if (v) v.classList.add('fx-in');
      }
      wrap.querySelectorAll('[data-o]').forEach(b => { b.onclick = async () => {
        picked = it.options[Number(b.dataset.o)];
        wrap.querySelectorAll('[data-o]').forEach(x => { x.disabled = true; });
        try { resp = await api('POST', '/api/v2/wordbook/answer', { word: it.word, mode: it.mode, picked }); }
        catch (e) { T.toast(e.message, 'err'); picked = null; paint(); return; }
        results.push({ word: it.word, ok: resp.ok, auto: resp.auto_mastered });
        paint(true);
      }; });
      const nx = wrap.querySelector('#wtNext'); if (nx) { nx.onclick = () => { i++; picked = null; resp = null; paint(); }; nx.focus({ preventScroll: true }); }
    }
    function onKey(e) {
      if (!document.body.contains(wrap)) { window.removeEventListener('keydown', onKey); return; }
      if (e.key === 'Enter' && resp) { const nx = wrap.querySelector('#wtNext'); if (nx && document.activeElement !== nx) { e.preventDefault(); nx.click(); } }
      if (!resp && /^[1-4a-dA-D]$/.test(e.key)) { const k = /\d/.test(e.key) ? Number(e.key) - 1 : 'abcd'.indexOf(e.key.toLowerCase()); const b = wrap.querySelector(`[data-o="${k}"]`); if (b && !b.disabled) b.click(); }
    }
    window.addEventListener('keydown', onKey);
    function done() {
      window.removeEventListener('keydown', onKey);
      const ok = results.filter(r => r.ok).length, auto = results.filter(r => r.auto).length;
      wrap.innerHTML = `<section class="g-card o-card v2x-hero" style="min-height:0"><span class="v2x-chip">單詞本訓練完成</span><h2>${ok} / ${results.length} 個答對</h2><p class="v2-sub">${auto ? `有 ${auto} 個字連續答對 ${MASTER_N} 次，已自動打勾。` : `同一個字連續答對 ${MASTER_N} 次會自動打勾。`}</p><div class="hero-actions"><button type="button" class="v2-btn white go" id="goOn" style="background:#fff;color:#17120F">回單詞本</button><button type="button" class="v2-btn ghost" id="goMore" style="color:#fff;border-color:rgba(255,255,255,.5)">再練一輪</button></div></section>`;
      wrap.querySelector('#goOn').onclick = () => T.goto('wordbook');
      wrap.querySelector('#goMore').onclick = () => renderWbTrain(root);
      wrap.querySelector('#goOn').focus();
    }
    paint();
  }

  V.wordbook = { id: 'wordbook', label: '單詞本', icon: '', render: renderWordbook };
  V['v2-wbtrain'] = { id: 'v2-wbtrain', label: '單詞本訓練', icon: '', hidden: true, render: renderWbTrain };
  V['v2-run'] = { id: 'v2-run', label: '今日練習', icon: '', hidden: true, render: renderRun };
  V['v2-chapter'] = { id: 'v2-chapter', label: '章節', icon: '', hidden: true, render: renderChapter };
  V['v2-mock-result'] = { id: 'v2-mock-result', label: '模擬成績', icon: '', hidden: true, render: renderMockResult };
  V['v2-library'] = { id: 'v2-library', label: '講義庫', icon: '', render: renderLibrary };
  V['v2-topic'] = { id: 'v2-topic', label: '專題講義', icon: '', hidden: true, render: (...a) => V2.renderTopic(...a) };
  V['v2-mustread'] = { id: 'v2-mustread', label: '開始前必讀', icon: '', hidden: true, render: (...a) => V2.renderMustRead(...a) };
  V['v2-audio'] = { id: 'v2-audio', label: '講義口播', icon: '', hidden: true, render: (...a) => V2.renderAudio(...a) };
  V['v2-progress'] = { id: 'v2-progress', label: '我的進度', icon: '', render: renderProgress };
  V['v2-appendix'] = { id: 'v2-appendix', label: '附錄', icon: '', render: renderAppendix };
  // v3.2 鍵盤：開著的對話框（抽屜、引導、搜尋）把 Tab 焦點留在框內，Shift+Tab 反向循環
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const dlg = [...document.querySelectorAll('[aria-modal="true"]')].filter(d => d.getClientRects().length).pop();
    if (!dlg) return;
    const f = [...dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(x => x.getClientRects().length);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!dlg.contains(document.activeElement)) { e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }, true);
  Object.keys(RETIRED).forEach(id => { delete V[id]; });

  Object.assign(V2, { startMistakeTrain });
})();
