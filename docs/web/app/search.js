/*
 * search.js — 命令列搜尋面板（Ctrl/Cmd + K；唯讀查詢；純記憶體；零第三方）
 * 流程：頂列放大鏡或快捷鍵喚起 → 功能視圖由前端依標籤即時過濾；
 *       題目／知識點輸入後 debounce，再以唯讀 GET 取得，序號只接受最新回應。
 * 紀律：不寫紀錄、不寫本機儲存、不掛定時輪詢、不觀察 DOM 變動；
 *       所有動態文字先經 T.esc，高亮片段跳脫後再包 mark；一律 addEventListener；
 *       顏色只引用既有 CSS 變數。
 */
'use strict';
(function () {
  if (!window.T || typeof window.T.api !== 'function') return;
  // 12-10 omer 要求：手機（觸控、寬度 640 以下）整個不要搜尋面板；電腦版照舊用 Ctrl+K
  if (window.matchMedia && window.matchMedia('(max-width: 640px)').matches && window.matchMedia('(pointer: coarse)').matches) return;

  var DEBOUNCE_MS = 150;
  var MATCH_LABEL = {
    id_exact: '編號完全相符',
    id_includes: '編號包含',
    stem_prefix: '題幹開頭相符',
    stem_includes: '題幹包含',
    option_includes: '選項包含'
  };

  var SITE_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="16.6" y1="16.6" x2="21" y2="21"></line></svg>';

  /* ---------- 記憶體狀態（關閉即重置，不持久化） ---------- */
  var state = {
    open: false,
    active: -1,
    views: [],
    questions: [],
    kps: [],
    error: '',
    reqSeq: 0,
    timer: null,
    items: []
  };

  var overlay = null;
  var panel = null;
  var input = null;
  var results = null;

  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  /* 安全高亮：保留原文大小寫；先比對定位，再對每段各自跳脫，命中段包 mark */
  function highlight(text, kw) {
    var hay = text == null ? '' : String(text);
    if (!kw) return window.T.esc(hay);
    var needle = String(kw);
    var hayLow = hay.toLowerCase();
    var needleLow = needle.toLowerCase();
    var out = [];
    var i = 0;
    while (i < hay.length) {
      var at = hayLow.indexOf(needleLow, i);
      if (at < 0) {
        out.push(window.T.esc(hay.slice(i)));
        break;
      }
      if (at > i) out.push(window.T.esc(hay.slice(i, at)));
      out.push('<mark>' + window.T.esc(hay.slice(at, at + needle.length)) + '</mark>');
      i = at + needle.length;
    }
    return out.join('');
  }

  function viewsFiltered(kw) {
    var all = Object.values(window.VIEWS || {}).filter(function (v) { return !v.hidden; });
    if (!kw) return all;
    var lk = kw.toLowerCase();
    return all.filter(function (v) {
      return (v.label || '').toLowerCase().indexOf(lk) >= 0 ||
             (v.id || '').toLowerCase().indexOf(lk) >= 0;
    });
  }

  /* ---------- 建立 DOM（只建一次） ---------- */
  function build() {
    var host = document.querySelector('.top-right');
    var btn = el('button', 'cm-open-btn');
    btn.type = 'button';
    btn.setAttribute('aria-label', '開啟搜尋命令列（Ctrl+K）');
    btn.title = '搜尋功能、題目與知識點（Ctrl+K）';
    btn.innerHTML = SITE_SVG;
    btn.addEventListener('click', open);
    if (host) host.appendChild(btn);

    overlay = el('div', 'cm-overlay');
    overlay.id = 'cmOverlay';

    panel = el('div', 'cm-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', '搜尋命令列');

    var inputWrap = el('div', 'cm-input-wrap');
    var siteIcon = el('span', 'cm-input-icon');
    siteIcon.innerHTML = SITE_SVG;
    siteIcon.setAttribute('aria-hidden', 'true');
    input = el('input', 'cm-input');
    input.type = 'text';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('aria-label', '搜尋關鍵字');
    input.placeholder = '搜尋功能、題目、知識點…';
    inputWrap.appendChild(siteIcon);
    inputWrap.appendChild(input);

    results = el('div', 'cm-results');
    results.setAttribute('role', 'listbox');

    var footer = el('div', 'cm-footer');
    footer.appendChild(keyRow(['↑', '↓'], '選取'));
    footer.appendChild(keyRow(['Enter'], '開啟'));
    footer.appendChild(keyRow(['Esc'], '關閉'));
    footer.appendChild(el('span', 'cm-foot-spacer'));
    var tip = el('span', 'cm-foot-tip');
    tip.textContent = 'Ctrl + K';
    footer.appendChild(tip);

    panel.appendChild(inputWrap);
    panel.appendChild(results);
    panel.appendChild(footer);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    input.addEventListener('input', onInput);
    results.addEventListener('mouseover', onHover);
    results.addEventListener('click', onClickItem);
    document.addEventListener('keydown', onKeydown);
  }

  function keyRow(keys, label) {
    var row = el('span', 'cm-foot-row');
    keys.forEach(function (k) {
      var kbd = el('kbd');
      kbd.textContent = k;
      row.appendChild(kbd);
    });
    row.appendChild(document.createTextNode(' ' + label));
    return row;
  }

  /* ---------- 開關 ---------- */
  function open() {
    state.open = true;
    state.active = -1;
    state.error = '';
    state.questions = [];
    state.kps = [];
    state.items = [];
    state.reqSeq += 1;
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    input.value = '';
    render();
    overlay.classList.add('open');
    if (input.focus) input.focus();
  }

  function close() {
    state.open = false;
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    state.reqSeq += 1;
    state.questions = [];
    state.kps = [];
    state.error = '';
    state.active = -1;
    state.items = [];
    input.value = '';
    render();
    overlay.classList.remove('open');
  }

  /* ---------- 資料流 ---------- */
  function onInput() {
    var kw = input.value.trim();
    state.views = viewsFiltered(kw);
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    if (!kw) {
      state.reqSeq += 1;
      state.questions = [];
      state.kps = [];
      state.error = '';
      state.active = -1;
      render();
      return;
    }
    state.error = '';
    render();
    state.timer = setTimeout(function () { fetchSearch(kw); }, DEBOUNCE_MS);
  }

  function fetchSearch(kw) {
    var seq = state.reqSeq + 1;
    state.reqSeq = seq;
    window.T.api('GET', '/api/search', { q: kw }).then(function (data) {
      if (seq !== state.reqSeq) return; /* 過期回應忽略 */
      state.error = '';
      state.questions = Array.isArray(data.questions) ? data.questions : [];
      state.kps = Array.isArray(data.knowledge_points) ? data.knowledge_points : [];
      render();
    }).catch(function () {
      if (seq !== state.reqSeq) return;
      state.error = '查詢失敗，請稍後重試';
      state.questions = [];
      state.kps = [];
      render();
    });
  }

  /* ---------- 渲染 ---------- */
  function render() {
    results.innerHTML = '';
    state.items = [];
    state.active = state.active >= resultsCount() ? -1 : state.active;
    var kw = input.value.trim();
    state.views = viewsFiltered(kw);

    if (state.error) {
      var err = el('div', 'cm-error');
      err.textContent = state.error;
      results.appendChild(err);
    }

    if (state.views.length) addGroup('功能導覽', state.views, 'view', kw);
    if (state.questions.length) addGroup('題目', state.questions, 'q', kw);
    if (state.kps.length) addGroup('知識點', state.kps, 'kp', kw);

    var none = !state.views.length && !state.questions.length && !state.kps.length && !state.error;
    if (none) {
      var empty = el('div', 'cm-empty');
      empty.textContent = '找不到符合的結果';
      results.appendChild(empty);
    }
    syncActive();
  }

  function resultsCount() {
    return state.views.length + state.questions.length + state.kps.length;
  }

  function addGroup(title, arr, kind, kw) {
    var head = el('div', 'cm-group-title');
    head.textContent = title;
    results.appendChild(head);
    arr.forEach(function (d) {
      var item = el('div', 'cm-item');
      item.setAttribute('role', 'option');
      var icon = el('span', 'cm-item-icon');
      var body = el('div', 'cm-item-body');
      var main = el('div', 'cm-item-title');
      var sub = el('div', 'cm-item-sub');
      body.appendChild(main);
      body.appendChild(sub);
      item.appendChild(icon);
      item.appendChild(body);

      if (kind === 'view') {
        icon.textContent = d.icon || '•';
        main.innerHTML = highlight(d.label, kw);
        sub.textContent = d.id || '';
      } else if (kind === 'q') {
        icon.textContent = '題';
        main.innerHTML = highlight(d.preview || '', kw);
        var parts = [];
        if (d.subject_name) parts.push(d.subject_name);
        if (d.year != null && String(d.year) !== '') parts.push(String(d.year));
        parts.push('#' + String(d.id));
        sub.textContent = parts.join(' · ');
        var qtag = el('span', 'cm-item-tag');
        qtag.textContent = MATCH_LABEL[d.match_field] || '相符';
        item.appendChild(qtag);
      } else {
        icon.textContent = '點';
        main.innerHTML = highlight(d.title || '', kw);
        sub.innerHTML = highlight(d.preview || '', kw);
        var ktag = el('span', 'cm-item-tag');
        ktag.textContent = d.subject_name || d.subject || '';
        if (ktag.textContent) item.appendChild(ktag);
      }

      var rec = { kind: kind, data: d };
      item._cmItem = rec;
      state.items.push(rec);
      results.appendChild(item);
    });
  }

  function itemNodes() {
    return Array.prototype.slice.call(results.querySelectorAll('.cm-item'));
  }

  function syncActive() {
    var nodes = itemNodes();
    nodes.forEach(function (n) { n.classList.remove('cm-active'); });
    if (state.active >= 0 && state.active < nodes.length) {
      var n = nodes[state.active];
      n.classList.add('cm-active');
      if (n.scrollIntoView) n.scrollIntoView({ block: 'nearest' });
    }
  }

  function move(step) {
    var n = state.items.length;
    if (!n) return;
    var a = state.active + step;
    if (a < 0) a = 0;
    else if (a >= n) a = n - 1;
    state.active = a;
    syncActive();
  }

  function activate(rec) {
    if (!rec) return;
    if (rec.kind === 'view') {
      window.T.goto(rec.data.id);
    } else if (rec.kind === 'q') {
      // v2.0：搜尋到的題目用新版作答畫面開啟（同樣走 /api/answer）
      if (window.VIEWS && window.VIEWS['v2-run']) window.T.goto('v2-run', { step: 'search', ids: [rec.data.id], title: '搜尋到的題目' });
      else window.T.goto('practice', 'single:' + rec.data.id);
    } else {
      // v2.0：搜尋到的知識點直接打開那一章
      if (window.VIEWS && window.VIEWS['v2-chapter']) window.T.goto('v2-chapter', rec.data.id);
      else window.T.goto('practice', 'kp:' + rec.data.id);
    }
    close();
  }

  function activateActive() {
    activate(state.items[state.active]);
  }

  function onHover(e) {
    if (!e.target || !e.target.closest) return;
    var it = e.target.closest('.cm-item');
    if (!it) return;
    var idx = itemNodes().indexOf(it);
    if (idx >= 0) {
      state.active = idx;
      syncActive();
    }
  }

  function onClickItem(e) {
    if (!e.target || !e.target.closest) return;
    var it = e.target.closest('.cm-item');
    if (!it) return;
    activate(it._cmItem);
  }

  function onKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      open();
      return;
    }
    if (!state.open) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); activateActive(); }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
