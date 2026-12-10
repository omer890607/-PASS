/*
 * v2-home.js — 領隊考試通 v2 介面：今日學習路徑（首頁）、第一次開啟的引導、下一步怎麼走
 * 11-26 階段 5：由原本 2,000 行的 v2.js 拆出。各檔共用 window.V2；函式一律在呼叫時才向 V2 取，載入順序見 index.html。
 * 正式作答一律走既有 POST /api/answer；補救重答走 /api/path/remedial（標記、不計分不排程）。
 */
'use strict';
(function () {
  const V2 = window.V2 = window.V2 || {};
  const I = V2.I;
  const T = V2.T;
  const api = (...a) => V2.api(...a);
  const esc = V2.esc;
  const fmtDate = (...a) => V2.fmtDate(...a);
  const greet = (...a) => V2.greet(...a);
  const ring = (...a) => V2.ring(...a);
  const spark = (...a) => V2.spark(...a);

  /* ================= 今日學習路徑（首頁） ================= */
  async function renderPath(root) {
    root.innerHTML = `<div class="v2-skel" role="status" aria-label="載入中"><i></i><i></i><i></i></div>`;
    let d;
    let mr = null;
    try { [d, mr] = await Promise.all([api('GET', '/api/path/today'), api('GET', '/api/must-read').catch(() => null)]); } catch (e) { root.innerHTML = `<div class="v2-wrap"><div class="g-card"><p>載入失敗：${esc(e.message)}</p></div></div>`; return; }
    if (V2.isPhone && V2.isPhone()) return renderPathPhone(root, d, mr);
    const req = d.steps.filter(s => !s.optional);
    const pct = req.length ? d.progress.done / req.length : 1;
    const allDone = !d.next || (d.next.optional && req.every(s => s.done));
    const s = d.stats;
    const est = s.estimate;
    const need = Math.max(0, 20 - s.attempted);
    const nowIdx = d.next ? d.steps.indexOf(d.steps.find(x => x.id === d.next.id)) : -1;
    const stepsHtml = d.steps.map((st, i) => {
      const cls = st.done ? 'done' : (i === nowIdx ? 'now' : '');
      return `<li class="${cls}"><span class="v2x-n">${st.done ? I.check.replace('<svg', '<svg width="16" height="16"') : i + 1}</span><span class="tt"><b>${esc(st.title)}${st.count ? `・${st.count} 題` : ''}</b><span>${esc(st.desc)}</span></span>${st.optional ? '<span class="opt">選擇性</span>' : ''}</li>`;
    }).join('');
    const plan = d.plan || { recommended: 3, min: 3, max: 15, done_today: 0 };
    const week = (d.week || []).map(w => {
      const dt = new Date(w.date + 'T12:00:00');
      const cls = w.today ? 'today' : '';
      return `<div class="${cls}">${'日一二三四五六'[dt.getDay()]}<b class="num">${dt.getDate()}</b><small class="wk-n">${w.today ? `${w.done}/${w.sections}` : w.sections} 節</small>${w.mock ? `<small class="wk-m" title="${esc(w.mock_label || '模擬')}">模擬${w.mock_sub ? '<br>' + esc(w.mock_sub) : ''}</small>` : ''}</div>`;
    }).join('');
    const goal = plan.short_of_time ? (d.stats.sections_per_day || plan.recommended) : plan.recommended;
    const left = Math.max(0, goal - plan.done_today);
    const reminder = plan.unlimited ? '考前 30 天：不設上限，以複習和模擬為主，新講義能讀多少算多少。'
      : left > 0 ? `今天的目標 ${goal} 節，還差 ${left} 節。`
      : plan.short_of_time && plan.done_today < plan.recommended ? `今天的目標達成了。要在考前全部讀完，每天得讀 ${plan.recommended} 節；有空再按「加讀」。`
      : plan.done_today < plan.max ? `今天的目標達成了。想多讀可以按「加讀」，一天最多 ${plan.max} 節。` : `今天已達上限 ${plan.max} 節，休息一下，睡眠也是記憶的一部分。`;
    const todo = d.steps.filter(x => x.kind !== 'info').map(x => `<li class="${x.done ? 'ok' : ''}"><span class="ck" aria-hidden="true">${x.done ? I.check.replace('<svg', '<svg width="14" height="14"') : ''}</span><span>${esc(x.title.replace(/^新的一節：.*/, '讀講義 ' + goal + ' 節').replace(/^想多讀？.*/, '加讀（選擇性）'))}${x.count ? `・${x.count} 題` : ''}</span></li>`).join('');

    root.innerHTML = `
    <div class="v2-wrap">
      <div class="v2-head">
        <div><p class="v2-sub">${esc(fmtDate())}</p><h1 class="v2-h1">${greet()}，今天走這條路就好</h1></div>
        <span class="v2-pill">${I.flame.replace('<svg', '<svg width="18" height="18"')}連續 <b class="num">${s.streak}</b> 天</span>
      </div>
      ${d.notice ? `<section class="g-card tight notice ${esc(d.notice.level || 'info')}" role="note" aria-label="${esc(d.notice.title)}"><b>${esc(d.notice.title)}</b><span>${esc(d.notice.text)}${d.notice.source && d.notice.source.url ? ` <a href="${esc(d.notice.source.url)}" target="_blank" rel="noopener">${esc(d.notice.source.label || '公告')}</a>` : ''}</span></section>` : ''}
      ${V2.mustReadCard ? V2.mustReadCard(mr) : ''}
      <div class="v2-grid">
        <div class="ticket-wrap"><section class="ticket" aria-labelledby="heroT" data-vt-dst>
          <div class="tk-main">
            <div class="tk-top"><span class="tk-kicker">今日學習路徑・約 ${d.minutes} 分鐘</span>${allDone ? '' : `<span class="tk-kicker">第 ${Math.min(req.length, d.progress.done + 1)} / ${req.length} 步</span>`}</div>
            <h2 id="heroT">${allDone ? '今天的建議都完成了' : esc(d.next ? d.next.title : '今天沒有排定的步驟')}</h2>
            <p class="tk-plan">${plan.short_of_time
              ? `今天的目標 <b>${d.stats.sections_per_day}</b> 節講義（每節約 ${plan.minutes_per_section} 分鐘，照你每天 ${plan.daily_minutes} 分鐘排）。要在考前全部讀完，每天得讀 ${plan.recommended} 節，有空就按「加讀」補上。`
              : `今天的目標 <b>${plan.recommended}</b> 節講義（每節約 ${plan.minutes_per_section || 20} 分鐘，依剩下 ${d.days_left} 天平均排）${plan.unlimited ? '；考前 30 天不設上限，能讀多少算多少' : ''}。`}</p>
            <ol class="steps">${stepsHtml || '<li class="now"><span class="v2x-n">1</span><span class="tt"><b>今天沒有排定的步驟</b><span>可以休息，或從附錄自由練習</span></span></li>'}</ol>
            <div class="hero-actions">
              ${d.next ? `<button type="button" class="v2-btn go" id="goNext">${d.next.optional ? '再學一節' : '繼續'}</button>` : `<span class="hero-done">明天系統會再幫你排好。好好休息，睡眠也是記憶的一部分。</span>`}
            </div>
          </div>
          <div class="tk-stub" aria-label="今日進度">
            <span class="tk-date">${esc(fmtDate())}</span>
            ${ring(pct, '今日完成')}
            <div class="tk-days"><b>${d.days_left}</b><span>天後考試</span></div>
          </div>
        </section></div>
        <section class="g-card cal" aria-label="行事曆：今天要做什麼">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="v2-label">行事曆</span><span class="v2-sub">距離考試 <b class="num" style="color:var(--ink);font-size:18px">${d.days_left}</b> 天</span></div>
          <div class="week">${week}</div>
          <div><div class="v2-label" style="margin-bottom:6px">今天要做</div><ul class="todo-list">${todo || '<li class="ok"><span class="ck"></span><span>今天沒有排定的事</span></li>'}</ul></div>
          <div class="remind" role="note">${esc(reminder)}</div>
        </section>
      </div>
      <section class="g-card strip" aria-label="數字摘要">
        <button type="button" class="v2x-cell" data-to="v2-progress"><span class="k">四科預估平均<i>${est ? '官方線 60' : ''}</i></span><span class="v num">${est && est.mean !== null ? est.mean : '—'}${est && est.mean !== null ? '<small>分</small>' : ''}</span><span class="s">${est && est.pass_probability !== null ? `通過預估 ${Math.round(est.pass_probability * 100)}%` : (est ? `四科都考過模擬才算（還差 ${est.missing.length} 科）` : '考完一次模擬考就開始估算')}</span></button>
        <button type="button" class="v2x-cell" data-to="v2-progress"><span class="k">英語預估<i>${est ? '門檻 50' : ''}</i></span><span class="v num">${est && est.english !== null ? est.english : '—'}${est && est.english !== null ? '<small>分</small>' : ''}</span>${spark(s.last7.map(x => x.n ? x.ok / x.n : 0))}</button>
        <button type="button" class="v2x-cell" data-to="mistakes"><span class="k">今天到期的複習</span><span class="v num">${s.due_review}<small>題</small></span><span class="s">錯題本還有 ${s.wrong_pool} 題</span></button>
        <button type="button" class="v2x-cell" data-to="v2-library"><span class="k">入境章</span><span class="v num">${s.chapters_done}<small>/ ${s.chapters_total} 片</small></span><div class="v2x-bar"><i style="--p:${(Math.round(s.chapters_done / Math.max(1, s.chapters_total) * 100)) / 100}"></i></div></button>
      </section>
      <p class="disclaim">預估分數依你的作答推估，僅供參考，不代表保證。本程式為非官方出版品，與交通部觀光署無隸屬關係。</p>
    </div>`;
    const go = root.querySelector('#goNext');
    if (go) go.onclick = () => launchStep(d.next);
    root.querySelectorAll('[data-to]').forEach(c => { c.onclick = () => T.goto(c.dataset.to); });
    if (V2.wireMustReadCard) V2.wireMustReadCard(root);
    if (d.settings && !d.settings.onboarded && !document.querySelector('#onboard')) openOnboarding(d, () => renderPath(root));
  }

  /* ================= 12-10 手機版首頁：一張主卡＋一個「繼續」，其餘縮成一眼看懂的小格 ================= */
  function renderPathPhone(root, d, mr) {
    const req = d.steps.filter(x => !x.optional);
    const allDone = !d.next || (d.next.optional && req.every(x => x.done));
    const st = d.stats;
    const est = st.estimate;
    const plan = d.plan || { recommended: 3 };
    const goal = plan.short_of_time ? (st.sections_per_day || plan.recommended) : plan.recommended;
    // 主卡標題：「新的一節：提防片語…」拆成小標「新的一節」＋大字重點；說明只留「第幾節・哪一章」
    const nx = d.next || null;
    const tt = nx ? String(nx.title || '') : '';
    const cut = tt.indexOf('：');
    const kicker = allDone ? '今天' : nx && nx.kind === 'chapter' ? '新的一節' : (cut > 0 ? tt.slice(0, cut) : (tt || '下一步'));
    const head = allDone ? '明天會再幫你排好，好好休息' : (cut > 0 ? tt.slice(cut + 1) : nx && nx.count ? `${tt}・${nx.count} 題` : (tt || '今天沒有排定的步驟'));
    const nAudio = mr && (mr.subjects || []).reduce((a, x) => a + (x.audio || 0), 0);
    const short = x => x.title.replace(/^新的一節：.*/, '讀講義 ' + goal + ' 節').replace(/^想多讀？.*/, '加讀一節').replace(/^每週模擬考：/, '模擬考・');
    const todo = d.steps.filter(x => x.kind !== 'info').map(x => `<li class="${x.done ? 'ok' : ''}${nx && x.id === nx.id && !allDone ? ' now' : ''}"><span class="ck" aria-hidden="true">${x.done ? I.check : ''}</span><span class="t">${esc(short(x))}${x.count ? `・${x.count} 題` : ''}</span>${x.optional ? '<small>選擇性</small>' : ''}</li>`).join('');
    const week = (d.week || []).map(w => {
      const dt = new Date(w.date + 'T12:00:00');
      return `<li class="${w.today ? 'today' : ''}" aria-label="${dt.getMonth() + 1} 月 ${dt.getDate()} 日，${w.sections} 節${w.mock ? '，' + esc(w.mock_label || '模擬考') : ''}"><span>${'日一二三四五六'[dt.getDay()]}</span><b class="num">${dt.getDate()}</b>${w.mock ? `<small>${esc(w.mock_sub || '模擬')}</small>` : '<small>&nbsp;</small>'}</li>`;
    }).join('');
    const mrSubs = mr && (mr.subjects || []).length ? mr.subjects.map(x => {
      const n = x.sections.length || 1;
      const p = x.sections_read / n;
      return `<button type="button" class="mh-mr-b" data-mr="${esc(x.id)}" aria-label="${esc(x.title)}，已讀 ${x.sections_read} / ${n} 部分">
        <b>${esc(x.title.replace('領隊', ''))}</b><span class="mh-mr-n num">${x.sections_read}<small>/${n}</small></span><span class="mh-line" aria-hidden="true"><i style="--p:${p.toFixed(3)}"></i></span></button>`;
    }).join('') : '';
    const nt = d.notice;
    const notice = nt ? `<details class="mh-note ${esc(nt.level || 'info')}"><summary><span class="dot" aria-hidden="true"></span><b>${esc(nt.title)}</b>${I.chev}</summary><p>${esc(nt.text)}${nt.source && nt.source.url ? ` <a href="${esc(nt.source.url)}" target="_blank" rel="noopener">查看公告</a>` : ''}</p></details>` : '';
    root.innerHTML = `
    <div class="v2-wrap mh">
      <header class="mh-top">
        <div><p class="mh-date">${esc(fmtDate())}</p><h1 class="mh-hi">${greet()}${st.streak ? `<span class="mh-streak">${I.flame}<b class="num">${st.streak}</b> 天</span>` : ''}</h1></div>
        <div class="mh-days" aria-label="距離考試 ${d.days_left} 天"><b class="num">${d.days_left}</b><span>天後考試</span></div>
      </header>
      ${notice}
      ${nx ? `<div class="mh-row mh-start mh-slide">
        <span class="mh-trail" aria-hidden="true"></span>
        <button type="button" class="mh-knob" id="goNext" aria-label="${nx.optional ? '再學一節' : '從這裡開始'}：往右滑開始" aria-describedby="mhSub">${I.arrow}</button>
        <span class="mh-row-tx mh-slide-tx"><b id="mhT">${nx.optional ? '再學一節' : '從這裡開始'}</b><small id="mhSub">${esc(kicker)}・${esc(head)}</small></span></div>`
        : `<section class="mh-row mh-start done" aria-labelledby="mhT"><span class="mh-row-tx"><b id="mhT">今天完成了</b><small>${esc(head)}</small></span><span class="mh-ok" aria-hidden="true">${I.check}</span></section>`}
      ${nAudio ? `<button type="button" class="mh-row mh-audio" id="mhAudio" data-to="v2-audio">
        <span class="mh-row-tx"><b>講義口播</b><small id="mhAudioS">${nAudio} 集・開車通勤也能聽</small></span>
        <span class="mh-eq" aria-hidden="true"><i></i><i></i><i></i></span>${I.chev}</button>` : ''}
      ${todo ? `<section class="mh-sec" aria-labelledby="mhTodo"><h3 id="mhTodo">今天要做<small>約 ${d.minutes} 分鐘</small></h3><ul class="mh-todo">${todo}</ul></section>` : ''}
      ${mrSubs ? `<section class="mh-sec" aria-labelledby="mhMr"><h3 id="mhMr">開始前必讀<small>近五年常考重點・有口播</small></h3><div class="mh-mr">${mrSubs}</div></section>` : ''}
      <section class="mh-sec" aria-labelledby="mhWk"><h3 id="mhWk">這一週</h3><ol class="mh-week">${week}</ol></section>
      <section class="mh-stats" aria-label="數字摘要">
        <button type="button" data-to="v2-progress"><span>預估分數</span><b class="num">${est && est.mean !== null ? est.mean : '—'}</b><small>${est && est.pass_probability !== null ? `通過 ${Math.round(est.pass_probability * 100)}%` : '考過模擬考才估'}</small></button>
        <button type="button" data-to="mistakes"><span>到期複習</span><b class="num">${st.due_review}</b><small>錯題 ${st.wrong_pool} 題</small></button>
        <button type="button" data-to="v2-library"><span>已讀完</span><b class="num">${st.chapters_done}</b><small>共 ${st.chapters_total} 節</small></button>
      </section>
      <p class="disclaim">預估僅供參考。本程式為非官方出版品，與交通部觀光署無隸屬關係。</p>
    </div>`;
    const go = root.querySelector('#goNext');
    if (go) wireSlide(go.closest('.mh-slide'), go, () => launchStep(d.next));
    root.querySelectorAll('[data-to]').forEach(c => { c.onclick = () => T.goto(c.dataset.to); });
    if (V2.wireMustReadCard) V2.wireMustReadCard(root);
    // 講義口播卡：正在播就顯示集名、音條會跳
    const au = root.querySelector('#mhAudio');
    if (au && V2.onAudio) {
      const paint = () => {
        if (!au.isConnected) { off(); return; }
        const n = V2.audioNow ? V2.audioNow() : null;
        au.classList.toggle('playing', !!(n && n.playing));
        const s2 = au.querySelector('#mhAudioS');
        if (s2) s2.textContent = n ? `${n.playing ? '正在播' : '暫停在'}・${n.title}` : `${nAudio} 集・開車通勤也能聽`;
      };
      const off = V2.onAudio(paint);
      paint();
    }
    if (d.settings && !d.settings.onboarded && !document.querySelector('#onboard')) openOnboarding(d, () => renderPath(root));
  }

  /* 12-11 omer：「從這裡開始」改成滑動解鎖（只有手機版）。橘色按鈕在左、字在右；手指把按鈕往右滑，字跟著淡掉。
     手感照 iPhone：超出兩端有阻力（橡皮筋）、放手時照甩的速度推算落點、彈簧帶一點回彈。
     按鈕碰到右端的瞬間濺出大小不一的橘色水滴墨水，同一瞬間就換到這一節（新頁快速淡入，墨水飛在新頁上）。
     只點一下：按鈕往右探一下再彈回，提示要用滑的。鍵盤 Enter、讀螢幕的點擊：自動滑過去。減少動態：放手或按下就直接進去。 */
  function wireSlide(box, knob, go) {
    if (!box) { knob.onclick = go; return; }
    const tx = box.querySelector('.mh-slide-tx'), trail = box.querySelector('.mh-trail');
    const PAD = 11, RM = () => V2.reducedMotion() || !Element.prototype.animate;
    let x = 0, max = 0, raf = 0, busy = false, drag = null, lastDown = 0;
    const measure = () => { max = Math.max(40, box.clientWidth - knob.offsetWidth - PAD * 2); };
    const rubber = (d, dim) => (1 - 1 / (d * 0.55 / dim + 1)) * dim;   // iOS 的橡皮筋公式
    const paint = lift => {
      const p = Math.max(0, Math.min(1, x / max));
      knob.style.transform = `translate3d(${x.toFixed(2)}px,0,0)${lift ? ' scale(1.06)' : ''}`;
      tx.style.opacity = Math.max(0, 1 - p * 1.7).toFixed(3);
      tx.style.transform = `translate3d(${(p * 10).toFixed(2)}px,0,0)`;
      trail.style.width = `${knob.offsetWidth + Math.max(0, x)}px`;
    };
    // 彈簧（質量 1，k 勁度、c 阻尼，速度 px/s）；wall＝右端是牆，碰到就觸發 onHit 並反彈
    const spring = (to, v, k, c, onHit) => {
      cancelAnimationFrame(raf);
      let last = performance.now(), hit = false;
      const step = now => {
        const dt = Math.min(0.032, Math.max(0, (now - last) / 1000)); last = now;
        for (let i = 0; i < 4; i++) {
          const h = dt / 4;
          v += (-k * (x - to) - c * v) * h; x += v * h;
          if (onHit && x >= max - 0.5) {
            x = max;
            if (v > 0) v = -v * 0.32;
            if (!hit) { hit = true; onHit(); }
          }
        }
        paint(false);
        if (Math.abs(v) < 6 && Math.abs(x - to) < 0.5) {
          x = to; paint(false);
          if (onHit && !hit) { hit = true; onHit(); }
          return;
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const finish = () => {
      if (RM()) return go();
      try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) { /* 不支援就算了 */ }
      inkSplash(knob);
      if (V2.plainNav) V2.plainNav();   // 這次換頁不用 view transition：它會把畫面凍成截圖，墨水會被蓋淡
      go();   // omer 12-11：濺出的同一瞬間就進下一頁，不能有延遲感；新頁快速淡入，墨水飛在新頁上
    };
    const complete = v => {
      if (busy) return;
      busy = true; box.classList.add('go');
      if (RM()) { x = max; paint(false); return go(); }
      spring(max, Math.max(v, 900), 420, 20, finish);
    };
    const nudge = () => { if (RM()) return complete(0); x = Math.max(0, x); spring(0, 760, 360, 17); };   // 減少動態：點一下就直接進去
    const velocity = () => {
      const now = performance.now(), s = drag.s.filter(o => now - o.t < 90);
      if (s.length < 2) return 0;
      const a = s[0], b = s[s.length - 1];
      return b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0;   // px/ms
    };
    knob.addEventListener('pointerdown', e => {
      if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
      lastDown = performance.now();
      measure(); cancelAnimationFrame(raf);
      try { knob.setPointerCapture(e.pointerId); } catch (err) { /* 舊瀏覽器 */ }
      drag = { id: e.pointerId, sx: e.clientX, x0: x, moved: 0, s: [{ t: lastDown, x }] };
      knob.classList.add('grab'); paint(true);
    });
    knob.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const raw = drag.x0 + (e.clientX - drag.sx);
      drag.moved = Math.max(drag.moved, Math.abs(e.clientX - drag.sx));
      if (raw >= max) {   // 一碰到右端就算數
        const v = Math.max(velocity(), 0.6) * 1000;
        drag = null; knob.classList.remove('grab');
        try { knob.releasePointerCapture(e.pointerId); } catch (err) { /* 已放開 */ }
        x = Math.min(x, max - 0.5);
        return complete(v);
      }
      x = raw < 0 ? -rubber(-raw, 60) : raw;
      const now = performance.now();
      drag.s.push({ t: now, x });
      if (drag.s.length > 12) drag.s.shift();
      paint(true);
    });
    const up = (e, cancelled) => {
      if (!drag || e.pointerId !== drag.id) return;
      lastDown = performance.now();   // 放手後瀏覽器會補一個 click，別當成鍵盤按的
      const v = velocity(), moved = drag.moved;
      drag = null; knob.classList.remove('grab');
      if (!cancelled && moved < 6) { paint(false); return nudge(); }
      const proj = x + v * 150;   // 照 iOS 的減速推算放手後會滑到哪（甩得越用力滑得越遠）
      if (!cancelled && (proj > max * 0.6 || x > max * 0.8)) return complete(v * 1000);
      if (RM()) { x = 0; return paint(false); }
      spring(0, v * 1000, 330, 25);   // 沒過門檻：彈回左邊，帶一點回彈
    };
    knob.addEventListener('pointerup', e => up(e, false));
    knob.addEventListener('pointercancel', e => up(e, true));
    // 不是手指或滑鼠按的（鍵盤 Enter／空白鍵、讀螢幕）：自動滑過去
    knob.addEventListener('click', () => {
      if (busy || performance.now() - lastDown < 800) return;
      measure(); complete(1500);
    });
  }
  // 碰到右端的瞬間：從按鈕右緣濺出大小不一的橘色水滴墨水（水滴圓頭朝前、尖尾在後）。omer 12-11：中間不要大墨珠。
  // 右邊是牆、螢幕也快到底，所以墨水多半往上、往下、往回濺，往右的只有短短幾滴。
  // omer 12-11 要 3D、但不要光澤：每滴是霧面，左上稍亮、邊緣稍暗（沒有白色亮點），影子落在右下；
  // 每滴有遠近：近的大、飛得遠、影子深，像往鏡頭飛；遠的小、淡、微微模糊。
  let inkSeq = 0;
  function inkSplash(knob) {
    const r = knob.getBoundingClientRect();
    const ox = r.right - 6, oy = r.top + r.height / 2;
    const layer = document.createElement('div');
    layer.className = 'm-ink';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    const TONES = [['#F7895C', '#F26A36', '#C2410C'], ['#F47B4C', '#F05A28', '#B9370F'], ['#FF9466', '#FF7A45', '#C94A14'], ['#EE6C3E', '#E2491A', '#A8300C']];   // 霧面：亮面只比本色亮一點，不反光
    const LX = -0.6, LY = -0.8;   // 光從左上來（螢幕座標）
    const uid = `mi${++inkSeq}`;
    // 一滴：外層只負責位置、大小、影子（不旋轉，影子才會一直落在右下）；裡面的 svg 轉向飛行方向，亮面跟著反算回左上
    const drop = (k, th, tone) => {
      const phi = th - Math.PI / 2;   // 水滴圓頭在下方，轉到飛行方向
      const lx = LX * Math.cos(phi) + LY * Math.sin(phi), ly = -LX * Math.sin(phi) + LY * Math.cos(phi);
      const fx = 10 + 4.6 * lx, fy = 18 + 4.6 * ly;
      return `<svg viewBox="0 0 20 28" style="transform:rotate(${(phi * 180 / Math.PI).toFixed(1)}deg)"><defs><radialGradient id="${uid}g${k}" gradientUnits="userSpaceOnUse" cx="10" cy="16" r="13" fx="${fx.toFixed(2)}" fy="${fy.toFixed(2)}">
        <stop offset="0" stop-color="${tone[0]}"/><stop offset=".42" stop-color="${tone[1]}"/><stop offset="1" stop-color="${tone[2]}"/></radialGradient></defs>
        <path d="M10 0C10 0 20 12.5 20 18a10 10 0 0 1-20 0C0 12.5 10 0 10 0z" fill="url(#${uid}g${k})"/>
</svg>`;
    };
    const N = 30, room = Math.max(12, window.innerWidth - ox - 4);
    for (let i = 0; i < N; i++) {
      const roll = Math.random();
      const z = Math.random() * 2 - 1;   // 遠近：-1 最遠、1 最近
      const depth = 1 / (1 - z * 0.42);   // 透視：近的放大
      const w = (roll < .55 ? 5 + Math.random() * 5 : roll < .88 ? 10 + Math.random() * 6 : 17 + Math.random() * 7) * depth;
      const h = w * 1.4;
      const th = Math.PI + ((i / N) * 2 - 1) * 2.75 + (Math.random() - .5) * .3;   // 以「往回」為中心張開將近一整圈，只留往右一小角
      let dist = (40 + Math.random() * 125) * depth * (w > 20 ? .7 : 1);
      if (Math.cos(th) > 0) dist = Math.min(dist, room / Math.max(.2, Math.cos(th)), 60);
      const dx = Math.cos(th) * dist, dy = Math.sin(th) * dist;
      const g = (14 + Math.random() * 26) * depth;
      const tone = TONES[i % TONES.length];
      const sh = Math.max(0, z + 1);   // 越近影子越遠、越散
      const d = document.createElement('i');
      d.className = 'm-ink-drop';
      d.style.cssText = `left:${ox - w / 2}px;top:${oy - h / 2}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;` +
        `filter:drop-shadow(${(1 + sh * 1.6).toFixed(1)}px ${(2 + sh * 2.6).toFixed(1)}px ${(1.5 + sh * 2.2).toFixed(1)}px rgba(120,38,8,${(.22 + sh * .1).toFixed(2)}))${z < -.45 ? ' blur(.6px)' : ''};z-index:${Math.round((z + 1) * 10)}`;
      d.innerHTML = drop(i, th, tone);
      layer.appendChild(d);
      const end = z > .55 ? 1.25 : 1;   // 最近的幾滴像衝向鏡頭，最後再放大一點
      d.animate([
        { transform: 'translate(0,0) scale(.25)', opacity: 1, easing: 'cubic-bezier(.12,.8,.3,1)' },
        { transform: `translate(${dx * .9}px,${dy * .9}px) scale(.95)`, opacity: 1, offset: .3, easing: 'ease-out' },
        { transform: `translate(${dx}px,${dy + g * .45}px) scale(${end})`, opacity: z < -.45 ? .85 : 1, offset: .68, easing: 'ease-in' },
        { transform: `translate(${dx}px,${dy + g}px) scale(${(end * .85).toFixed(2)})`, opacity: 0 }
      ], { duration: 720 + Math.random() * 320, fill: 'forwards' });
      // 飛行時沿方向拉長，落定後變回圓滾滾（在旋轉過的 svg 上做，才會順著飛的方向）
      const sv = d.firstElementChild, rot = sv.style.transform;
      sv.animate([
        { transform: `${rot} scale(1,1)` }, { transform: `${rot} scale(.9,1.5)`, offset: .3 }, { transform: `${rot} scale(1,1.05)`, offset: .66 }, { transform: `${rot} scale(1,1)` }
      ], { duration: 650 + Math.random() * 200, easing: 'ease-out', fill: 'forwards' });
    }
    setTimeout(() => layer.remove(), 1300);
  }

  /* ---------- 11-26 第一次開啟的 3 步引導：考試日期 → 每天可讀多久 → 怎麼用（用詞說明） ---------- */
  function openOnboarding(d, onDone) {
    const ex = new Date(String(d.exam_date || '') + 'T12:00:00');
    const exTxt = isNaN(ex) ? '' : `${ex.getFullYear()} 年 ${ex.getMonth() + 1} 月 ${ex.getDate()} 日（星期${'日一二三四五六'[ex.getDay()]}）`;
    const plan = d.plan || {};
    const per = plan.minutes_per_section || 20;
    const need = plan.recommended || 3;
    const OPTS = [30, 45, 60, 90, 120, 180];
    let mins = (d.settings && d.settings.daily_minutes) || 60;
    let step = 0;
    const host = document.createElement('div');
    host.id = 'onboard';
    host.innerHTML = '<div class="drawer-bg"></div><div class="kg-dlg ob-dlg" role="dialog" aria-modal="true" aria-labelledby="obT"><div class="kg-body"></div></div>';
    document.body.appendChild(host);
    const body = host.querySelector('.kg-body');
    const finish = async (save) => {
      try { await api('POST', '/api/path/settings', save ? { daily_minutes: mins, onboarded: true } : { onboarded: true }); } catch (e) { /* 示範模式 */ }
      host.remove();
      if (onDone) onDone();
    };
    const fit = () => Math.max(1, Math.floor(mins / per));
    const render = () => {
      const bar = `<div class="kg-prog" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k < step ? 'done' : k === step ? 'now' : ''}"></i>`).join('')}</div>`;
      const top = `<div class="kg-top"><span class="kg-step">歡迎使用・${step + 1}／3</span><button type="button" class="v2-btn small ghost" id="obSkip">之後再說</button></div>`;
      if (step === 0) {
        // 外語考科：英語／日語（字面用 \u 跳脫，介面換語言時才不會被一起換掉）
        const LANG = [['english', '\u82f1\u8a9e'], ['japanese', '\u65e5\u8a9e']];
        const curT = window.TLE_TRACK === 'japanese' ? 'japanese' : 'english';
        body.innerHTML = `${top}${bar}<h2 id="obT">你要考的是 116 年外語領隊</h2>
          <div class="seg ob-seg" role="group" aria-label="外語考科">${LANG.map(([k, l]) => `<button type="button" data-lang="${k}" class="${k === curT ? 'on' : ''}" aria-pressed="${k === curT}">${l}</button>`).join('')}</div>
          <p class="kg-d" id="obLangNote">外語科選你報名的語言；其他三科都一樣。之後可以在「設定」改。</p>
          <p class="ob-big num">${d.days_left}<small> 天</small></p>
          <p class="kg-d">考試日期：${esc(exTxt)}（以考選部公告為準）。程式會從考試那天往回排：每天告訴你讀幾節、複習哪些題、什麼時候考模擬考。</p>
          <div class="kg-act"><button type="button" class="v2-btn go" id="obGo">下一步</button></div>`;
      } else if (step === 1) {
        const f = fit(), short = f < need;
        body.innerHTML = `${top}${bar}<h2 id="obT">你每天大約可以讀多久？</h2>
          <div class="seg ob-seg" role="group" aria-label="每天可讀時間">${OPTS.map(m => `<button type="button" data-m="${m}" class="${m === mins ? 'on' : ''}" aria-pressed="${m === mins}">${m >= 60 ? (m / 60) + ' 小時' : m + ' 分鐘'}</button>`).join('')}</div>
          <p class="kg-d" aria-live="polite">一節約 ${per} 分鐘，每天 ${mins} 分鐘大約可以讀 <b>${f}</b> 節。${short ? `要在考前讀完全部，每天需要 ${need} 節；時間不夠也沒關係，先照你的時間排，有空時按「加讀」多讀幾節。` : `要在考前讀完全部，每天需要 ${need} 節，時間夠用。`}</p>
          <p class="v2-sub">之後可以在「我的進度」改。</p>
          <div class="kg-act"><button type="button" class="v2-btn go" id="obGo">下一步</button><button type="button" class="v2-btn ghost" id="obBack">上一步</button></div>`;
        body.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { mins = Number(b.dataset.m); render(); const x = body.querySelector(`[data-m="${mins}"]`); if (x) x.focus(); }; });
      } else {
        body.innerHTML = `${top}${bar}<h2 id="obT">每天只要按「繼續」</h2>
          <ul class="ob-gloss">
            <li><b>一章</b><span>＝一個考點，例如「護照效期與限制」。讀完整章就集滿一枚入境章。</span></li>
            <li><b>一節</b><span>＝一片拼圖，約 ${per} 分鐘：先考 → 讀講義 → 記憶小卡 → 講給自己聽 → 助教 → 最後測驗，全對就拼上一片。</span></li>
            <li><b>複習</b><span>＝快忘記時，程式會把題目排回今日路徑；答錯的題會進錯題本。</span></li>
          </ul>
          <div class="kg-act"><button type="button" class="v2-btn go" id="obGo">開始讀第一節</button><button type="button" class="v2-btn ghost" id="obBack">上一步</button></div>`;
      }
      body.querySelectorAll('[data-lang]').forEach(btn => { btn.onclick = () => window.TLETrack && window.TLETrack.choose(btn.dataset.lang, body.querySelector('#obLangNote'), () => api('POST', '/api/path/settings', { onboarded: false }).catch(() => {})); });
      body.querySelector('#obSkip').onclick = () => finish(false);
      const bk = body.querySelector('#obBack'); if (bk) bk.onclick = () => { step -= 1; render(); };
      body.querySelector('#obGo').onclick = () => { if (step < 2) { step += 1; render(); } else finish(true); };
      body.querySelector('#obGo').focus();
    };
    render();
  }

  async function launchNext() {
    try {
      const d = await api('GET', '/api/path/today');
      if (d.next && !d.next.optional) return launchStep(d.next);
    } catch (e) { /* 失敗就回首頁 */ }
    T.goto('dashboard');
  }
  function launchStep(st) {
    if (!st) return T.goto('dashboard');
    if (st.kind === 'chapter') return T.goto('v2-chapter', st.kp);
    if (st.kind === 'mock') { try { sessionStorage.setItem('tle_mock_pre', st.subject || ''); } catch (e) { /* 略過 */ } return T.goto('mock'); }
    return T.goto('v2-run', { step: st.id, ids: st.ids, title: st.title, kp: st.kp });
  }

  Object.assign(V2, { renderPath, launchNext });
})();
