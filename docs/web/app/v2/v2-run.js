/*
 * v2-run.js — 領隊考試通 v2 介面：執行一個步驟（複習／補救／新題）
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const I = V2.I;
  const MASTER_N = V2.MASTER_N;
  const T = V2.T;
  const api = (...a) => V2.api(...a);
  const esc = V2.esc;
  const launchNext = (...a) => V2.launchNext(...a);
  const loopBar = (...a) => V2.loopBar(...a);
  const quiz = (...a) => V2.quiz(...a);
  const startMistakeTrain = (...a) => V2.startMistakeTrain(...a);

  /* ================= 執行一個步驟（複習／補救／新題） ================= */
  function renderRun(root, param) {
    const p = param || {};
    const ids = Array.isArray(p.ids) ? p.ids : [];
    const recall = p.step === 'review' || p.step === 'revisit' || p.step === 'recall';
    const loopIdx = p.step === 'review' ? 3 : (p.step === 'revisit' ? 4 : 2);
    root.innerHTML = `<div class="v2-wrap narrow" id="runWrap"></div>`;
    const wrap = root.querySelector('#runWrap');
    if (!p.step) { return T.goto('dashboard'); }
    const pathStep = ['review', 'wrong', 'new', 'revisit', 'recall'].includes(p.step);
    if (!ids.length) { finish([]); return; }
    const header = (i, n) => p.step === 'mistakes'
      ? `<div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">錯題本</div><b style="font-size:18px">${esc(p.title || '練習')}・第 ${Math.min(i + 1, n)} / ${n} 題</b></div><button type="button" class="x-btn" aria-label="回錯題本" onclick="T.goto('mistakes')">${I.x}</button></div><div class="v2x-bar"><i style="--p:${(Math.round(i / n * 100)) / 100}"></i></div></div>`
      : `<div class="g-card tight stagebar"><div class="v2x-row"><div><div class="v2-label">今日路徑</div><b style="font-size:18px">${esc(p.title || '練習')}・第 ${Math.min(i + 1, n)} / ${n} 題</b></div><button type="button" class="x-btn" aria-label="回到今日路徑" onclick="T.goto('dashboard')">${I.x}</button></div><div class="v2x-bar"><i style="--p:${(Math.round(i / n * 100)) / 100}"></i></div>${loopBar(loopIdx, loopIdx, recall ? '主動回想' : '')}</div>`;
    quiz(wrap, { ids, recall, remedial: true, header, onDone: finish, streak: false });

    async function finish(results) {
      if (pathStep) { try { await api('POST', '/api/path/step', { step: p.step, kp: p.kp }); } catch (e) { /* 示範模式等 */ } }
      const bucket = p.step === 'new' || p.step === 'recall' ? 'new' : (p.step === 'wrong' ? 'wrong' : 'review');
      if (results.length && pathStep && p.step !== 'revisit') { try { await api('POST', '/api/queue/done', { bucket, n: results.length }); } catch (e) { /* 略過 */ } }
      const ok = results.filter(r => r.ok).length;
      if (p.step === 'mistakes') {
        wrap.innerHTML = `<section class="g-card o-card v2x-hero" style="min-height:0"><span class="v2x-chip">錯題本訓練完成</span><h2>${ok} / ${results.length} 題答對</h2><p class="v2-sub">這是正式作答，結果照常排進之後的複習。錯題要在錯題本的循環模擬考答對才會消除。</p><div class="hero-actions"><button type="button" class="v2-btn white go" id="goOn" style="background:#fff;color:#17120F">回錯題本</button><button type="button" class="v2-btn ghost" id="goMore" style="color:#fff;border-color:rgba(255,255,255,.5)">再練 10 題</button></div></section>`;
        wrap.querySelector('#goOn').onclick = () => T.goto('mistakes');
        wrap.querySelector('#goMore').onclick = () => startMistakeTrain(p.subject);
        wrap.querySelector('#goOn').focus();
        return;
      }
      wrap.innerHTML = `<section class="g-card o-card v2x-hero" style="min-height:0"><span class="v2x-chip">這一步完成</span><h2>${esc(p.title || '')}${results.length ? `：${ok} / ${results.length} 題答對` : ''}</h2><p class="v2-sub">${results.length - ok ? '答錯的題已排進之後的複習，系統會在你快忘記時再考你。' : '全部答對，這些題的下次複習會往後延。'}${results.some(r => r.guess && r.ok) ? `標了「猜的」而答對的 ${results.filter(r => r.guess && r.ok).length} 題不算數，明天再考一次。` : ''}</p><div class="hero-actions"><button type="button" class="v2-btn white go" id="goOn" style="background:#fff;color:#17120F">繼續</button></div></section>`;
      const b = wrap.querySelector('#goOn'); b.onclick = launchNext; b.focus();
    }
  }

  Object.assign(V2, { renderRun });
})();
