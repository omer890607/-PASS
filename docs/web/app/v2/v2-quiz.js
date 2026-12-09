/*
 * v2-quiz.js — 領隊考試通 v2 介面：作答引擎、語音輸入（小麥克風）、AI 教練聊天框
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
  const WB = V2.WB;
  const aiOn = (...a) => V2.aiOn(...a);
  const api = (...a) => V2.api(...a);
  const enTok = (...a) => V2.enTok(...a);
  const esc = V2.esc;
  const passageHtml = (...a) => V2.passageHtml(...a);
  const translateBtn = (...a) => V2.translateBtn(...a);
  // 發音喇叭：共用 v2-core.js 的 TTS（只在公布答案後出現；日語讀音題的選項就是答案，作答前不能聽）
  const TTS = V2.TTS;
  // 這一題的語言：語文科才有喇叭；日語組的語文科是日語
  const sayLang = q => (q && q.subject === 'english' && !q.is_variant) ? (window.TLE_TRACK === 'japanese' ? 'ja-JP' : 'en-GB') : null;
  // 念出來的文字：拿掉題號記號與括號；空格換成停頓（fill 有給就填進正確答案，聽到完整句子）
  const sayText = (text, fill) => {
    let t = String(text || '').replace(/（\d+）/g, ' ').replace(/[〔〕]/g, '');
    const blanks = t.match(/[_＿]{2,}/g) || [];
    t = t.replace(/[_＿]{2,}/g, (fill && blanks.length === 1) ? ' ' + String(fill).replace(/[〔〕]/g, '') + ' ' : ' , ');
    return t.replace(/\s+/g, ' ').trim();
  };
  const sayBtn = (...a) => V2.sayBtn(...a);
  const wbLoad = (...a) => V2.wbLoad(...a);
  const wireTokens = (...a) => V2.wireTokens(...a);
  const wireTranslate = (...a) => V2.wireTranslate(...a);

  /* ================= 作答引擎（複習／補救／新題／章節練習共用） ================= */
  const CAUSES = (() => { try { return (T.state.scoring && T.state.scoring.error_causes) || null; } catch (e) { return null; } });

  function quiz(host, opt) {
    // opt: { ids, recall:boolean, remedial:boolean, kpTitle, onDone(results), header(i,n), pretest:secId }
    // pretest：讀講義前先試答（不計分、不公布正解）；正式作答時可先標「猜的」，猜對的會排回複習
    const st = { i: 0, results: [], q: null, phase: 'loading', pick: null, retry: null, resp: null, teach: null, reading: null, cause: null, guess: false };
    // 11-26 最後測驗：已正式答過的原題只記「回想練習」（drillIds）；opt.shuffle 打亂選項顯示順序（代號不變，解析對得上）
    const isDrill = () => !!(opt.drill || (opt.drillIds && st.q && opt.drillIds.has(st.q.id)));
    const formal = () => !isDrill() && !opt.pretest && st.q && !st.q.is_variant;
    const XREF = /以上|皆是|皆非|都對|都錯|兩者|前述|選項|[A-D]\s*[和與及、,]\s*[A-D]|all of the above|none of the above|both/i;
    let alive = true;

    async function load() {
      if (st.i >= opt.ids.length) { alive = false; window.removeEventListener('keydown', onKey); return opt.onDone(st.results); }
      st.phase = 'loading'; st.pick = null; st.retry = null; st.resp = null; st.teach = null; st.reading = null; st.cause = null; st.guess = false; st.justMarked = new Set();
      paint();
      try {
        const qid = opt.ids[st.i];
        // 改寫題（v- 開頭）：同一個重點換句子；作答只記在改寫題紀錄，不計分、不動排程
        if (/^v-/.test(qid)) { st.q = await api('GET', '/api/variant/questions/' + encodeURIComponent(qid)); st.q.is_variant = true; }
        else st.q = await api('GET', '/api/questions/' + encodeURIComponent(qid));
      } catch (e) { st.i++; return load(); }
      const keys = ['A', 'B', 'C', 'D'].filter(k => st.q.options && st.q.options[k] !== undefined);
      st.order = keys;
      if (opt.shuffle && !keys.some(k => XREF.test(String(st.q.options[k] || '')))) {
        for (let n = 0; n < 4 && st.order.join() === keys.join(); n++) st.order = keys.slice().sort(() => Math.random() - 0.5);
      }
      st.phase = opt.recall ? 'recall' : 'answer';
      paint();
    }
    async function fetchTeach() {
      const id = st.q.is_variant ? st.q.base_question : st.q.id;
      const [t, r] = await Promise.all([
        api('GET', '/api/teaching/' + encodeURIComponent(id)).catch(() => null),
        st.q.is_variant ? null : api('GET', '/api/readings/' + encodeURIComponent(id)).catch(() => null)
      ]);
      st.teach = t && t.found ? t.item : null;
      st.reading = r && r.found ? r.reading : null;
    }
    async function answer(k) {
      if (st.phase !== 'answer') return;
      st.pick = k; st.phase = 'sending'; paint();
      try {
        if (opt.pretest) {
          const r = await api('POST', '/api/path/pretest', { sec: opt.pretest, questionId: st.q.id, pick: k });
          st.resp = { ok: !!r.ok, correct_answers: [], next_due: null, pretest: true };
        } else if (isDrill()) {
          // 回想練習：同一天再考一次，只記「補救重答」標記，不計分、不動排程
          const r = await api('POST', '/api/path/remedial', { questionId: st.q.id, pick: k, via: 'recall' });
          st.resp = { ok: !!r.ok, correct_answers: r.correct_answers || [], next_due: null, drill: true };
        } else if (st.q.is_variant) {
          const r = await api('POST', '/api/variant/answer', { questionId: st.q.id, pick: k });
          st.resp = { ok: !!r.ok, correct_answers: r.accepted_answers || [], next_due: null, variant: true, explanation: r.answer_uniqueness_note || r.explanation || '' };
        } else {
          st.resp = await api('POST', '/api/answer', { questionId: st.q.id, pick: k });
        }
      } catch (e) { T.toast(e.message || '送出失敗', 'err'); st.phase = 'answer'; st.pick = null; paint(); return; }
      if (st.guess && formal()) {
        // 標了「猜的」：留紀錄；猜對的不算數，排回複習（既有的 /api/srs/redue，不改排程公式）
        st.resp.guessed = true;
        api('POST', '/api/path/guess', { questionId: st.q.id, ok: !!st.resp.ok }).catch(() => {});
        if (st.resp.ok) api('POST', '/api/srs/redue', { questionId: st.q.id }).catch(() => {});
      }
      if (!opt.pretest) await fetchTeach();
      if (!st.resp.ok && opt.remedial && !isDrill() && !opt.pretest) { st.phase = 'hint'; } else { st.phase = 'reveal'; }
      st.fx = st.phase;
      const sk = st.resp && st.resp.srs ? Number(st.resp.srs.consec_ok) || 0 : 0;
      st.results.push({ id: st.q.id, ok: st.resp.ok, pick: k, guess: !!st.resp.guessed, streak: sk, mastered: !!(opt.streak && st.resp.ok && !st.resp.guessed && sk === MASTER_N) });
      paint();
    }
    async function retry(k) {
      if (st.phase !== 'hint' || k === st.pick) return;
      st.retry = k;
      try {
        const r = await api('POST', '/api/path/remedial', { questionId: st.q.id, pick: k, via: aiOn() ? 'ai' : 'hint' });
        st.retryOk = !!r.ok;
      } catch (e) { st.retryOk = null; }
      st.phase = 'reveal'; st.fx = 'reveal'; paint();
    }
    function next() { st.i++; load(); }

    // 提示不能洩題：含選項代號（A–D）或正解原文的句子一律不用
    function safeHint(s) {
      if (!s) return false;
      if (/(^|[^A-Za-z])[A-D]([^A-Za-z]|$)/.test(s)) return false;
      const acc = (st.resp && st.resp.correct_answers) || [];
      for (const k of acc) { const txt = String((st.q.options || {})[k] || '').trim(); if (txt.length >= 2 && s.indexOf(txt) >= 0) return false; }
      return true;
    }
    function hintText() {
      const t = st.teach;
      const step0 = t && !st.q.is_variant && (t.steps || [])[0]; // 解題步驟寫的是原題的句子，改寫題不用
      if (safeHint(step0)) return { label: '線索', text: step0 };
      if (t && safeHint(t.contrast)) return { label: '先想想這個規則', text: t.contrast };
      if (opt.kpTitle && safeHint(opt.kpTitle)) return { label: '這題考的是', text: opt.kpTitle };
      return { label: '提示', text: '再讀一次題幹，圈出關鍵字（例如「錯誤」「不包括」），再刪去明顯不合的選項。' };
    }

    function optHtml() {
      const q = st.q; const acc = (st.resp && st.resp.correct_answers) || [];
      return (st.order || ['A', 'B', 'C', 'D'].filter(k => q.options && q.options[k] !== undefined)).map((k, idx) => {
        let cls = 'opt2', tag = '', dis = '';
        if (st.phase === 'sending') dis = 'disabled';
        if (st.phase === 'hint') {
          if (k === st.pick) { cls += ' wrong'; tag = '你的第一次選擇'; dis = 'disabled'; }
        }
        if (st.phase === 'reveal' && st.resp && st.resp.pretest) {
          dis = 'disabled';
          if (k === st.pick) { cls += st.resp.ok ? ' right' : ' wrong'; tag = '你的選擇'; } else cls += ' dim';
        } else if (st.phase === 'reveal') {
          dis = 'disabled';
          if (acc.includes(k)) { cls += ' right'; tag = '正確答案'; }
          else if (k === st.pick || k === st.retry) { cls += ' wrong'; tag = k === st.retry ? '重答選擇' : '你的選擇'; }
          else cls += ' dim';
        }
        if (st.phase === 'reveal') {
          const tx = (q.subject === 'english' && window.TLE_TRACK !== 'japanese') ? enTok(q.options[k], q.id, k2 => WB.set.has(k2)) : esc(q.options[k]);
          return `<div class="${cls}" role="group" aria-label="選項 ${k}${tag ? '・' + tag : ''}"><span class="k">${k}</span><span class="tx">${tx}</span>${st.resp && st.resp.pretest ? '' : sayBtn(sayText(q.options[k]), sayLang(q), '聽選項 ' + k + ' 的發音')}<span class="tg">${tag}</span></div>`;
        }
        return `<button type="button" class="${cls}" data-k="${k}" ${dis} aria-label="選項 ${k}：${esc(q.options[k])}"><span class="k">${k}</span><span class="tx">${esc(q.options[k])}</span><span class="tg">${tag}</span></button>`;
      }).join('');
    }

    function teachHtml() {
      const t = st.teach; const r = st.reading;
      let h = '';
      if (st.q.is_variant && st.resp && st.resp.explanation) h += `<div class="teach"><div class="v2x-row"><b>這題解析</b><span>${esc(st.resp.explanation)}</span></div></div>`;
      if (t) {
        h += `<div class="teach">
          ${t.point ? `<div class="v2x-row"><b>考點</b><span><b>${esc(t.point)}</b></span></div>` : ''}
          ${(t.steps || []).length && !st.q.is_variant ? `<div class="v2x-row"><b>解題步驟</b><ol>${t.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>` : ''}
          ${t.contrast ? `<div class="v2x-row"><b>易混辨析</b><span>${esc(t.contrast)}</span></div>` : ''}
          ${t.memo ? `<div class="v2x-row"><b>記憶法</b><span><span class="memo-chip">${esc(t.memo)}</span></span></div>` : ''}
          ${t.official_note ? `<div class="v2x-row"><b>官方說明</b><span>${esc(t.official_note)}</span></div>` : ''}
          ${t.currency && t.currency.status && t.currency.status !== 'ok' ? `<div class="v2x-row"><b>法規時效</b><span>考試答案依官方公布為準；現行規定：${esc(t.currency.now || '已有修正')}</span></div>` : ''}
          ${(t.basis || []).length ? `<div class="v2x-row"><b>依據</b><span>${t.basis.map(b => `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.label || b.url)}</a>`).join('<br>')}</span></div>` : ''}
        </div>`;
        if ((t.extend || []).length) h += `<details class="fold"><summary>延伸：為什麼是這樣</summary><div>${t.extend.map(x => typeof x === 'string' ? `<p>${esc(x)}</p>` : `<p>${esc(x.text || '')}${x.url ? `<br><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label || x.url)}</a>` : ''}</p>`).join('')}</div></details>`;
      } else if (st.resp && st.resp.explanation) {
        h += `<div class="teach"><div class="v2x-row"><b>解析</b><span>${esc(st.resp.explanation)}</span></div></div>`;
      }
      // 11-27 專題講義：這題屬於哪個高頻專題（v2-topics.js 自動補上；看完關掉回到這一題）
      if (!st.q.is_variant) h += `<div data-tpq="${esc(st.q.id)}"></div>`;
      // 官方給分：多個答案都給分、一律給分、官方更正答案時照實寫出（資料取自題庫，不另加判斷）
      const acc = st.q.accepted_answers || [];
      const off = [];
      if (st.q.rule_message && st.q.rule_code !== 'standard') off.push(st.q.rule_message);
      if (st.q.original_answer && st.q.answer && st.q.original_answer !== st.q.answer) off.push(`官方答案備註：原答案欄為 ${st.q.original_answer}，依備註以 ${st.q.answer} 為準`);
      if (off.length) h = `<div class="teach"><div class="v2x-row"><b>官方給分</b><span>${off.map(esc).join('<br>')}</span></div></div>` + h;
      if (r && (r.why || r.conclusion)) {
        const ev = r.evidence_level === 'verified' ? '已查證來源' : (r.evidence_level === 'inference' ? '依題目推理整理，未附外部來源' : '');
        const multi = acc.length > 1 && st.q.answer ? `<p class="v2-sub">這篇解析依題庫顯示答案（${esc(st.q.answer)}）撰寫；官方 ${esc(acc.join('、'))} 都給分，作答以官方給分為準。</p>` : '';
        h += `<details class="fold"><summary>原文解析${ev ? `<span class="ev-tag${r.evidence_level === 'verified' ? ' ok' : ''}">${esc(ev)}</span>` : ''}</summary><div>${multi}${r.conclusion ? `<p><b>${esc(r.conclusion)}</b></p>` : ''}${r.why ? `<p>${esc(r.why)}</p>` : ''}${r.background ? `<p>${esc(r.background)}</p>` : ''}${(r.sources || []).filter(s => s.url).map(s => `<p><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></p>`).join('')}</div></details>`;
      }
      return h;
    }

    function paint() {
      if (!alive) return;
      const n = opt.ids.length;
      const head = opt.header ? opt.header(st.i, n) : '';
      if (st.phase === 'loading' || !st.q) { host.innerHTML = head + `<section class="g-card read"><p class="v2-sub">載入題目…</p></section>`; return; }
      const q = st.q;
      const meta = q.is_variant
        ? `<div class="v2x-q-meta"><span>${esc(SUBJ[q.subject] || q.subject_name || '')}</span><span>改寫題・同一個重點換句子（非官方原題，不計分）</span></div>`
        : `<div class="v2x-q-meta"><span>${esc(SUBJ[q.subject] || q.subject_name || '')}</span><span>${q.past_exam ? '歷屆 ' : ''}${esc(String(q.year || ''))} 年${q.no ? `第 ${q.no} 題` : ''}</span></div>`;
      let body = '';
      if (st.phase === 'recall') {
        body = `<div class="recall-box"><b>先遮住選項，在腦中說出答案和理由。</b><span class="v2-sub">主動回想比直接看選項記得牢。</span><button type="button" class="v2-btn go" id="qShow">想好了，顯示選項</button></div>`;
      } else {
        body = `<div class="opts" role="group" aria-label="選項">${optHtml()}</div>`;
        if (st.phase === 'answer' && formal()) body += `<div class="v2x-conf"><button type="button" class="v2x-guess" id="qGuessT" aria-pressed="${st.guess}">${st.guess ? I.check.replace('<svg', '<svg width="16" height="16"') : ''}這題是用猜的</button><span class="kbd">沒把握就先按這個再選（G）・猜對的不算數，明天再考一次</span></div>`;
        if (st.phase === 'answer' && opt.pretest) body += `<p class="kbd" style="margin:12px 0 0">還沒讀講義，用猜的就好・猜錯沒關係，也不計分</p>`;
      }
      let after = '';
      if (st.phase === 'hint') {
        const h = hintText();
        after = `<div class="v2x-verdict hint">還沒公布答案<span>你選的 ${esc(st.pick)} 不對。先別急著看正解，再想一次。</span></div>
          <div class="hint-box"><span class="v2-label">${esc(h.label)}</span><span>${esc(h.text)}</span></div>
          ${aiOn() ? `<div id="aiHost"></div>` : ''}
          <div class="q-foot"><span class="kbd">從剩下的選項再選一次・這次重答會標記為「補救重答」，不計分</span><button type="button" class="v2-btn small ghost" id="qGiveUp">直接看答案</button></div>`;
      }
      if (st.phase === 'reveal' && st.resp.pretest) {
        after = `<div class="v2x-verdict ${st.resp.ok ? 'ok' : 'bad'}">${st.resp.ok ? '猜中了' : '沒猜中'}<span>先不公布正解・${st.resp.ok ? '讀講義確認是不是真的懂，還是剛好猜中' : '讀講義時找找看：正確答案是哪一個、為什麼'}</span></div>
          <div class="q-foot"><span class="kbd">Enter 繼續</span><button type="button" class="v2-btn go" id="qNext">${st.i + 1 >= n ? '去讀講義' : '下一題'}</button></div>`;
      } else if (st.phase === 'reveal') {
        const ok = st.resp.ok;
        const extra = st.retry ? (st.retryOk ? '補救重答答對了，記得這個推理過程。' : '補救重答仍未答對，看下面的解析。') : '';
        after = `<div class="v2x-verdict ${ok ? 'ok' : 'bad'}">${ok ? (st.resp.drill ? '這次想起來了' : (st.resp.guessed ? '猜中了，但不算數' : '答對了')) : (st.resp.drill ? '還沒記牢' : '答錯了')}<span>正確答案 <b>${esc((st.resp.correct_answers || []).join('、'))}</b>${ok && st.resp.guessed ? '・你標了猜的，明天的複習會再考一次' : ''}${st.resp.drill ? '・回想練習不計分，系統照原排程再考你' : (st.resp.variant ? (ok ? '・改寫題不計分；原題會在到期那天再考你' : '・改寫題不計分；這個重點明天會再出現') : (ok && st.resp.guessed ? '' : '・下次複習 ' + esc(st.resp.next_due || '已排程')))}${extra ? '・' + esc(extra) : ''}${opt.streak && !st.resp.drill && !st.resp.variant && st.resp.srs ? (st.resp.ok ? ((Number(st.resp.srs.consec_ok) || 0) >= MASTER_N ? `・連續答對 ${MASTER_N} 次，已自動打勾` : `・連續答對 ${Number(st.resp.srs.consec_ok) || 0}/${MASTER_N}`) : '・連續答對歸零') : ''}</span></div>
          ${(q.subject === 'english' && window.TLE_TRACK !== 'japanese') ? `<div class="tr-row"><span class="kbd">現在可以點題目或選項裡的字看中文</span>${translateBtn(q.stem)}</div>` : ''}
          ${teachHtml()}
          ${!ok && !st.resp.drill && !st.resp.variant ? `<div><div class="v2-label" style="margin-bottom:8px">這題錯在哪？（選填）</div><div class="causes">${(CAUSES() || []).map(c => `<button type="button" data-cause="${esc(c.id)}" class="${st.cause === c.id ? 'on' : ''}">${esc(c.label)}</button>`).join('')}</div>${st.cause ? `<p class="v2-sub" style="margin-top:8px">${esc(((CAUSES() || []).find(c => c.id === st.cause) || {}).advice || '')}</p>` : ''}</div>` : ''}
          <div class="q-foot"><span class="kbd">Enter 繼續${ok && !st.resp.drill && !st.resp.variant && !st.resp.guessed ? '・<button type="button" class="v2-link" id="qGuess">其實是猜的，明天再考一次</button>' : ''}</span><button type="button" class="v2-btn go" id="qNext">繼續</button></div>`;
      }
      const isEn = q.subject === 'english' && window.TLE_TRACK !== 'japanese';
      // 公布答案前：只標出「這一題剛點的字」；公布後才顯示所有已收藏的字
      const markFn = st.phase === 'reveal' ? (k => WB.set.has(k)) : (k => st.justMarked.has(k) && WB.set.has(k));
      const stemHtml = isEn ? enTok(q.stem, q.id, markFn) : esc(q.stem);
      const qKey = q.id + '|' + st.i;
      const fresh = host.dataset.qkey !== qKey;
      host.dataset.qkey = qKey;
      host.classList.toggle('v2-still', !fresh);
      const psg = q.passage ? passageHtml(q.passage, q.id, markFn, true) : '';
      // 題目的喇叭：公布答案後才有；只有一個空格且只有一個正解時，把正解填進去念完整句子
      if (fresh) TTS.stop();
      const accS = (st.resp && st.resp.correct_answers) || [];
      const stemSay = st.phase === 'reveal' && !(st.resp && st.resp.pretest) ? sayBtn(sayText(q.stem, accS.length === 1 ? q.options[accS[0]] : ''), sayLang(q), '聽題目的發音') : '';
      host.innerHTML = head + `<section class="g-card read" aria-live="polite">${meta}${psg}<p class="q-stem">${stemHtml}${stemSay}</p>${isEn ? `<p class="kbd" style="margin:-8px 0 14px">${st.phase === 'reveal' ? '點任何字可看中文並收進單詞本' : '作答中不顯示翻譯；不認識的字點一下先收進單詞本，答完再看中文'}</p>` : ''}${body}</section>${after ? `<section class="g-card" style="display:flex;flex-direction:column;gap:16px">${after}</section>` : ''}`;

      // 作答回饋：剛作答（或補救重答）的那一刻才播一次
      if (st.fx) {
        const acc = (st.resp && st.resp.correct_answers) || [];
        if (st.fx === 'reveal') {
          host.querySelectorAll('.opt2.right').forEach(el => el.classList.add('fx-pop'));
          host.querySelectorAll('.opt2.wrong').forEach(el => el.classList.add('fx-shake'));
        } else if (st.fx === 'hint') {
          host.querySelectorAll('.opt2.wrong').forEach(el => el.classList.add('fx-shake'));
        }
        const v = host.querySelector('.v2x-verdict'); if (v) v.classList.add('fx-in');
        st.fx = null;
      }
      if (isEn) wireTokens(host, q.stem, markFn, (key, on) => { if (on) st.justMarked.add(key); else st.justMarked.delete(key); }, st.phase === 'reveal' ? 'gloss' : 'collect');
      wireTranslate(host);
      const show = host.querySelector('#qShow'); if (show) show.onclick = () => { st.phase = 'answer'; paint(); };
      host.querySelectorAll('.opt2[data-k]').forEach(b => { b.onclick = () => (st.phase === 'hint' ? retry(b.dataset.k) : answer(b.dataset.k)); });
      const nx = host.querySelector('#qNext'); if (nx) { nx.onclick = next; nx.focus({ preventScroll: true }); }
      const gu = host.querySelector('#qGiveUp'); if (gu) gu.onclick = () => { st.phase = 'reveal'; paint(); };
      const gs = host.querySelector('#qGuess'); if (gs) gs.onclick = async () => { try { await api('POST', '/api/srs/redue', { questionId: q.id }); api('POST', '/api/path/guess', { questionId: q.id, ok: true }).catch(() => {}); st.resp.guessed = true; const r = st.results[st.results.length - 1]; if (r) { r.guess = true; r.mastered = false; } T.toast('好，明天的複習會再考你一次'); gs.disabled = true; } catch (e) { T.toast(e.message, 'err'); } };
      const gt = host.querySelector('#qGuessT'); if (gt) gt.onclick = () => { st.guess = !st.guess; paint(); const b = host.querySelector('#qGuessT'); if (b) b.focus({ preventScroll: true }); };
      host.querySelectorAll('[data-cause]').forEach(b => { b.onclick = async () => { st.cause = b.dataset.cause; try { await api('POST', '/api/answer/cause', { questionId: q.id, cause: st.cause }); } catch (e) { /* 選填，失敗不擋 */ } paint(); }; });
      const ah = host.querySelector('#aiHost');
      if (ah) aiChat(ah, { mode: 'socratic', questionId: q.id, pick: st.pick, title: 'AI 教練帶你想', autoStart: true });
    }

    function onKey(e) {
      if (!alive || !document.body.contains(host)) { window.removeEventListener('keydown', onKey); return; }
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const map = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', a: 'A', b: 'B', c: 'C', d: 'D' };
      const k = map[String(e.key).toLowerCase()];
      if (String(e.key).toLowerCase() === 'g' && st.phase === 'answer' && formal()) { st.guess = !st.guess; paint(); e.preventDefault(); return; }
      if (k && st.phase === 'answer') { answer(k); e.preventDefault(); }
      else if (k && st.phase === 'hint') { retry(k); e.preventDefault(); }
      else if (e.key === 'Enter' && st.phase === 'recall') { st.phase = 'answer'; paint(); e.preventDefault(); }
      else if (e.key === 'Enter' && st.phase === 'reveal') { next(); e.preventDefault(); }
    }
    window.addEventListener('keydown', onKey);
    wbLoad().then(load);
    return { stop() { alive = false; window.removeEventListener('keydown', onKey); } };
  }

  /* ---------- AI 對話元件（連線加值；失敗自動顯示離線提示） ---------- */
  // 錄音轉成 16kHz 單聲道 WAV（Gemini 一定讀得懂的格式）
  async function toWav16k(blob) {
    const buf = await blob.arrayBuffer();
    const AC = window.AudioContext || window.webkitAudioContext; const ac = new AC();
    const decoded = await ac.decodeAudioData(buf); ac.close();
    const rate = 16000; const len = Math.max(1, Math.ceil(decoded.duration * rate));
    const off = new OfflineAudioContext(1, len, rate); const src = off.createBufferSource(); src.buffer = decoded; src.connect(off.destination); src.start();
    const pcm = (await off.startRendering()).getChannelData(0);
    const out = new DataView(new ArrayBuffer(44 + pcm.length * 2));
    const w = (o, str) => { for (let i = 0; i < str.length; i++) out.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); out.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
    out.setUint32(24, rate, true); out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, pcm.length * 2, true);
    for (let i = 0; i < pcm.length; i++) { const v = Math.max(-1, Math.min(1, pcm[i])); out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7FFF, true); }
    const bytes = new Uint8Array(out.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  /* ---------- 11-26 語音輸入：任何輸入框旁的小麥克風（講話變文字，放進框裡，確認後再送出） ---------- */
  const MIC_S = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const STOP_S = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>';
  function micInput(btn, field, say) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const isElectron = /Electron/i.test(navigator.userAgent);
    let state = 'idle', stopFn = null;
    const set = (x) => {
      state = x;
      btn.classList.toggle('rec', x === 'rec'); btn.classList.toggle('busy', x === 'busy');
      btn.setAttribute('aria-pressed', x === 'rec' ? 'true' : 'false');
      btn.setAttribute('aria-label', x === 'rec' ? '停止並轉成文字' : '用講的輸入');
      btn.title = x === 'rec' ? '講完了，按這裡停止' : '用講的輸入（不用打字）';
      btn.innerHTML = x === 'rec' ? STOP_S : MIC_S;
      btn.disabled = x === 'busy';
    };
    const put = (t) => {
      t = String(t || '').trim(); if (!t) return;
      const sep = field.tagName === 'TEXTAREA' ? '\n' : ' ';
      field.value = (field.value.trim() ? field.value.trim() + sep : '') + t;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.focus();
    };
    set('idle');
    btn.onclick = async () => {
      if (state === 'rec') { if (stopFn) stopFn(); return; }
      if (state === 'busy') return;
      if (aiOn() && window.MediaRecorder && navigator.mediaDevices) {
        let stream;
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
        catch (e) { say(e && e.name === 'NotAllowedError' ? '麥克風被擋住了：到 Windows 設定 › 隱私權與安全性 › 麥克風，允許桌面應用程式使用' : '找不到麥克風，可以先用打的'); return; }
        const rec = new MediaRecorder(stream); const chunks = [];
        rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        const t0 = Date.now(); const iv = setInterval(() => { if (Date.now() - t0 > 90000 && rec.state === 'recording') rec.stop(); }, 500);
        rec.onstop = async () => {
          clearInterval(iv); stream.getTracks().forEach(t => t.stop());
          set('busy'); say('正在把你講的轉成文字…');
          try {
            const audio = await toWav16k(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
            const r = await api('POST', '/api/ai/transcribe', { audio, mime: 'audio/wav' });
            if (r.ok) { put(r.text); say('已轉成文字，看一下沒問題就送出'); }
            else say('這次沒轉成文字：' + (r.reason || 'AI 暫時無法使用') + '。可以用打的，或按 Windows 鍵＋H');
          } catch (e) { say('這次沒轉成文字，可以用打的'); }
          set('idle');
        };
        stopFn = () => { if (rec.state === 'recording') rec.stop(); };
        rec.start(1000); set('rec'); say('正在聽…講完再按一次（最長 1 分 30 秒；錄音只用來轉文字，不會保存）');
        return;
      }
      if (SR && !isElectron) {
        const r = new SR(); r.lang = 'zh-TW'; r.continuous = true; r.interimResults = false;
        r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) put(e.results[i][0].transcript); };
        r.onerror = () => { say('語音辨識停了，可以再按一次或用打的'); set('idle'); };
        r.onend = () => { if (state === 'rec') { set('idle'); say('已轉成文字，看一下沒問題就送出'); } };
        stopFn = () => r.stop();
        r.start(); set('rec'); say('正在聽…講完再按一次');
        return;
      }
      say('用講的要先在「附錄 › AI 學習教練」設定金鑰；現在也可以點一下輸入框，按 Windows 鍵＋H 用系統語音輸入');
      field.focus();
    };
  }

  function aiChat(host, o) {
    const hist = [];
    host.innerHTML = `<div class="ai-box"><div class="ai-head"><span class="dot"></span>${esc(o.title || 'AI 教練')}<span class="v2-sub" style="margin-left:auto;font-weight:500">連線功能・只依官方答案與教材回答</span></div><div class="ai-msgs" aria-live="polite"></div><form class="ai-form"><input class="v2-input" placeholder="${esc(o.placeholder || '回覆 AI 教練…（也可以按麥克風用講的）')}" aria-label="回覆 AI 教練"><button type="button" class="mic-s" aria-label="用講的輸入"></button><button type="submit" class="v2-btn small dark">送出</button></form><p class="mic-msg" role="status"></p></div>`;
    const msgs = host.querySelector('.ai-msgs');
    const form = host.querySelector('form');
    const input = form.querySelector('input');
    const micMsg = host.querySelector('.mic-msg');
    micInput(form.querySelector('.mic-s'), input, t => { micMsg.textContent = t; });
    function add(role, text) { const d = document.createElement('div'); d.className = 'ai-msg ' + role; d.textContent = text; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
    async function send(text) {
      if (text) { hist.push({ role: 'me', text }); add('me', text); }
      const wait = add('note', 'AI 教練思考中…');
      try {
        const r = await api('POST', '/api/ai/coach', { mode: o.mode, questionId: o.questionId, kpId: o.kpId, pick: o.pick, history: hist });
        wait.remove();
        if (r.ok) { hist.push({ role: 'ai', text: r.text }); add('ai', r.text); if (o.onReply) o.onReply(r.text); }
        else add('note', 'AI 目前無法使用（' + (r.reason || '離線') + '），請先用上面的離線內容。');
      } catch (e) { wait.remove(); add('note', 'AI 目前無法使用，請先用上面的離線內容。'); }
    }
    form.onsubmit = e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ''; send(t); };
    if (o.autoStart) send(o.firstText || '');
    return { send };
  }

  // 11-26 AI 助教用：把一題的題目和選項擺出來（不顯示答案）
  async function questionCard(qid) {
    let q = null;
    try { q = await api('GET', '/api/questions/' + encodeURIComponent(qid)); } catch (e) { q = null; }
    if (!q || !q.stem) return '';
    const opts = ['A', 'B', 'C', 'D'].filter(k => q.options && q.options[k] !== undefined).map(k => `<li><b>${k}</b><span>${esc(q.options[k])}</span></li>`).join('');
    return `<div class="tu-qcard"><span class="v2-label">這一題${q.passage ? '（閱讀測驗，文章在講義裡）' : ''}</span><p class="q-stem">${esc(q.stem)}</p><ol class="tu-opts">${opts}</ol></div>`;
  }

  Object.assign(V2, { quiz, toWav16k, micInput, aiChat, questionCard });
})();
