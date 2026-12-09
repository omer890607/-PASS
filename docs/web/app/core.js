/*
 * core.js — 前端核心：API 呼叫、全域狀態、路由、品牌變數注入、鍵盤作答、列印與下載工具
 * 資料流：啟動 → 載入 brand/scoring/meta/license → 建立導覽 → 預設顯示主畫面；
 * 各視圖由 ui.js 註冊，透過 goto(name) 切換，進場動畫 ≤200ms。
 */
'use strict';
(function () {
  const T = window.T = {
    state: { brand: null, scoring: null, meta: null, settings: {}, current: null, enrichAvailable: false },
    api: async function (method, url, body) {
      const opt = { method, headers: {} };
      if (body !== undefined) {
        if (method === 'GET') {
          // 瀏覽器禁止 GET/HEAD 帶 body；把條件改為 query string
          const u = new URL(url, location.origin);
          Object.entries(body).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, v); });
          url = u.pathname + u.search;
        } else {
          opt.headers['Content-Type'] = 'application/json';
          opt.body = JSON.stringify(body);
        }
      }
      const r = await fetch(url, opt);
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(data.message || r.statusText), { data, status: r.status });
      return data;
    },
    // 純二進位上傳（更新包 zip）
    upload: async function (url, blob) {
      const r = await fetch(url, { method: 'POST', body: blob });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(data.message || r.statusText), { data, status: r.status });
      return data;
    },
    esc: function (s) {
      if (s === null || s === undefined) return '';
      return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
    todayISO: function () {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    toast: function (msg, type) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.className = 'toast show' + (type ? ' ' + type : '');
      clearTimeout(this._t);
      this._t = setTimeout(() => { el.className = 'toast'; }, 2200);
    },
    // 11-26 階段 5：換頁只有這一層。其他檔案不再一層層包 T.goto，改用掛鉤：
    //   T.addRedirect(fn)  改導向（退場的舊頁 → 新畫面），回傳 { name, param } 或 null
    //   T.onBeforeGoto(fn) 離開目前畫面前（例：模擬考存進度）
    //   T.onAfterGoto(fn)  畫面換好後（例：舊導覽列高亮）
    //   T.transition       換頁動畫（v2 設定）：transition(name, param, run)，run() 會畫新畫面並跑 after 掛鉤
    _hooks: { redirect: [], before: [], after: [] },
    addRedirect: function (fn) { T._hooks.redirect.push(fn); },
    onBeforeGoto: function (fn) { T._hooks.before.push(fn); },
    onAfterGoto: function (fn) { T._hooks.after.push(fn); },
    transition: null,
    goto: function (name, param) {
      for (const f of T._hooks.redirect) { const to = f(name, param); if (to) { name = to.name; param = to.param; } }
      for (const f of T._hooks.before) { try { f(name, param); } catch (e) { console.error(e); } }
      const run = () => { const r = T.render(name, param); for (const f of T._hooks.after) { try { f(name, param); } catch (e) { console.error(e); } } return r; };
      return T.transition ? T.transition(name, param, run) : run();
    },
    render: function (name, param) {
      // 切離模擬考時先清掉倒數，避免背景計時到零後自動交卷；未交卷作答仍依已知限制不持久化
      if (typeof window.__tleMockTeardown === 'function') window.__tleMockTeardown();
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === name));
      const view = document.getElementById('view');
      view.classList.remove('view'); void view.offsetWidth; view.classList.add('view');
      const renderer = (window.VIEWS || {})[name];
      if (renderer) renderer.render(view, param);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    downloadJSON: function (filename, obj) {
      const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = filename; a.click();
      URL.revokeObjectURL(a.href);
    },
    setPrintArea: function (html) {
      const pa = document.getElementById('printArea');
      pa.innerHTML = html;
    },
    printArea: function (html) {
      this.setPrintArea(html);
      window.print();
    },
    setBrand: function (brand) {
      const root = document.documentElement.style;
      root.setProperty('--primary', brand.primary || '#0F766E');
      root.setProperty('--primary-soft', brand.primary_soft || '#E6F2F1');
      root.setProperty('--accent', brand.accent || '#F59E0B');
      root.setProperty('--accent-soft', brand.accent_soft || '#FEF3E2');
      document.getElementById('appName').textContent = brand.app_name || '考必過';
      document.getElementById('brandMark').textContent = (brand.app_short || 'T').slice(0, 2);
      document.title = brand.app_name || '考必過';
    }
  };

  // 鍵盤 1–4 作答（僅刷題視圖且尚未作答時生效）
  document.addEventListener('keydown', e => {
    if (window.KEY_ANSWER && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const btns = document.querySelectorAll('#practiceRoot .option:not(:disabled)');
      if (btns[idx]) btns[idx].click();
    }
  });

  async function boot() {
    try {
      const [brand, scoring, meta, settings] = await Promise.all([
        T.api('GET', '/api/brand'), T.api('GET', '/api/scoring'),
        T.api('GET', '/api/content/meta'), T.api('GET', '/api/settings').catch(() => ({ settings: {} }))
      ]);
      T.state.brand = brand; T.state.scoring = scoring; T.state.meta = meta; T.state.settings = settings.settings || {};
      try { T.state.scheduler = await T.api('GET', '/api/scheduler/status'); } catch (e) { T.state.scheduler = { engine: 'unknown', note: '排程狀態取得失敗' }; }
      T.setBrand(brand);
      document.getElementById('contentBadge').textContent =
        (meta.is_sample ? '示範題庫 ' : '內容包 ') + meta.content_version + `（${meta.question_count} 題）`;
      try { const es = await T.api('GET', '/api/enrich/status'); T.state.enrichAvailable = !!es.available; T.state.enrichStatusMessage = es.message || ''; } catch (e) { T.state.enrichAvailable = false; T.state.enrichStatusMessage = '補強狀態取得失敗'; }
    } catch (e) { T.toast('初始化部分資料失敗：' + e.message, 'err'); }
    refreshLicenseBadge();
    window.buildNav && window.buildNav();
    T.goto('dashboard');
  }

  async function refreshLicenseBadge() {
    try {
      const st = await T.api('GET', '/api/license');
      T.state.license = st;
      const el = document.getElementById('licenseBadge');
      el.textContent = st.label;
      el.className = 'badge ' + (st.demo ? 'badge-danger' : (st.state === 'activated' || st.state === 'trial') ? 'badge-ok' : 'badge-license');
    } catch (e) { /* 無授權時仍以自用版顯示 */ }
  }
  T.refreshLicenseBadge = refreshLicenseBadge;

  document.addEventListener('DOMContentLoaded', boot);
})();
