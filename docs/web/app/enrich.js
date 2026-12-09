/* =============================================================================
 * app/enrich.js — 「線上知識補強」前端元件（架構規格第 5、10 節）
 * 掛載：window.Enrich = { mount(el, ctx), onQuestionFocus(q) }
 * ctx ：{ api:{get,post}, getQuestion(id), brand, isOnline }
 *       ctx.api 可由主程式注入（避免直接相依伺服器框架）；未注入時改用 fetch。
 * 行為：
 *   - 取得官方說法 → POST /api/enrich/candidates
 *   - 每張候選卡顯示：發布機關、來源類型徽章、取回時間、原文摘錄 quote、
 *     可點開來源連結、條號/修正日 version_note、狀態徽章、交叉來源。
 *   - 無 source_url 一律不渲染「採納」按鈕，顯示「無來源，不得採納」。
 *   - accepted(official/cross-checked) 卡片集中顯示於題目下方，標示「來自官方來源」。
 *   - 離線、查無一級來源、來源不可達、模組載入失敗都有明確文案，不白畫面。
 *   - 卡片 retrieved_at 距今 >90 天標紅「需複查」，僅標示不自動刪除。
 * 無任何外部 CDN / 第三方依賴；樣式為本元件 scoped class。
 * ========================================================================== */
(function () {
  'use strict';

  var ENDPOINTS = {
    sources: '/api/enrich/sources',
    candidates: '/api/enrich/candidates',
    accept: '/api/enrich/accept',
    reject: '/api/enrich/reject',
    cards: '/api/enrich/cards',
    validity: '/api/enrich/check-validity',
    audit: '/api/enrich/audit'
  };

  var RECHECK_DAYS = 90;
  var TYPE_LABEL = { official: '官方', academic: '學術', media: '媒體', other: '其他' };
  var STATUS_LABEL = {
    pending: '待審核',
    official: '已採納 · 官方',
    'cross-checked': '已採納 · 交叉驗證',
    rejected: '已忽略'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtIso(iso) {
    if (!iso) return '—';
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      var pad = function (n) { return String(n).padStart(2, '0'); };
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
        ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    } catch (e) { return iso; }
  }

  function ageDays(iso) {
    if (!iso) return null;
    var t = new Date(iso).getTime();
    if (isNaN(t)) return null;
    return Math.floor((Date.now() - t) / 86400000);
  }

  /* ---------- 樣式（只注入一次；無外部 CDN） ---------- */
  function injectStyle() {
    if (document.getElementById('enrich-box-css')) return;
    var css = [
      '.enrich-box{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft JhengHei","PingFang TC",sans-serif;color:#233040;background:transparent;border:none;border-radius:0;padding:4px 0 0;margin:0;animation:enrichFade .18s ease-out}',
      '@keyframes enrichFade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
      '.enrich-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}',
      '.enrich-title{font-size:15px;font-weight:700;color:#1f2d3d;margin-right:auto}',
      '.enrich-btn{border:1px solid #c8d3e2;background:#fff;color:#233040;border-radius:10px;padding:7px 14px;font-size:13px;cursor:pointer;transition:all .15s;line-height:1.4}',
      '.enrich-btn:hover{background:#eef3fa;border-color:#9fb6d6}',
      '.enrich-btn.primary{background:#2f5d8f;color:#fff;border-color:#2f5d8f}',
      '.enrich-btn.primary:hover{background:#27507e}',
      '.enrich-btn.ghost{background:transparent;color:#5a6b80}',
      '.enrich-btn:disabled{opacity:.45;cursor:not-allowed;transform:none}',
      '.enrich-note{font-size:12.5px;color:#5a6b80;background:#fff;border-radius:10px;padding:9px 12px;margin:8px 0}',
      '.enrich-note.warn{background:#fff6ec;color:#8a5316;border:1px solid #f3d6b3}',
      '.enrich-note.err{background:#fdeeee;color:#9a3232;border:1px solid #f3c1c1}',
      '.enrich-note.ok{background:#eef7f0;color:#23603a;border:1px solid #c8e6cf}',
      '.enrich-section-title{font-size:13px;font-weight:700;color:#34495e;margin:12px 0 8px;letter-spacing:.5px}',
      '.enrich-card{background:#fff;border:1px solid #e3e8f0;border-radius:12px;padding:12px 14px;margin:10px 0;box-shadow:0 2px 10px rgba(31,45,61,.06)}',
      '.enrich-card.accepted{border-left:3px solid #4a8f6b;background:#fdfffe}',
      '.enrich-badges{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}',
      '.enrich-chip{display:inline-block;font-size:11.5px;padding:2px 9px;border-radius:999px;line-height:1.5}',
      '.enrich-chip.type{background:#e7eef8;color:#2f5d8f}',
      '.enrich-chip.status{background:#fff3d9;color:#8a5f12}',
      '.enrich-chip.official{background:#eef7f0;color:#23603a}',
      '.enrich-chip.cross{background:#ece8f8;color:#5a43a8}',
      '.enrich-chip.rejected{background:#eef0f3;color:#788392}',
      '.enrich-chip.recheck{background:#fdeeee;color:#a32727;font-weight:700}',
      '.enrich-card-title{font-size:14px;font-weight:700;color:#1f2d3d;margin:2px 0 8px;line-height:1.5}',
      '.enrich-card-body{font-size:13.5px;color:#34495e;line-height:1.7;white-space:pre-wrap}',
      '.enrich-quote{font-size:12.5px;color:#5a6b80;background:#f4f7fb;border-left:3px solid #b9cbe2;border-radius:0 8px 8px 0;padding:7px 10px;margin:8px 0;line-height:1.6}',
      '.enrich-meta{font-size:12px;color:#6a7888;margin:8px 0;line-height:1.8}',
      '.enrich-meta a{color:#2f5d8f;text-decoration:none;word-break:break-all}',
      '.enrich-meta a:hover{text-decoration:underline}',
      '.enrich-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}',
      '.enrich-extra{font-size:12px;color:#6a7888;margin-top:8px;border-top:1px dashed #e3e8f0;padding-top:8px;line-height:1.7}',
      '.enrich-empty{font-size:13px;color:#6a7888;background:#fff;border:1px dashed #cfd8e4;border-radius:10px;padding:12px;text-align:center;margin:8px 0}',
      '.enrich-hidden{display:none}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'enrich-box-css';
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* ---------- 預設 API（未注入 ctx.api 時使用 fetch） ---------- */
  function defaultApi() {
    return {
      get: function (path) {
        return fetch(path, { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); });
      },
      post: function (path, data) {
        return fetch(path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data || {})
        }).then(function (r) { return r.json(); });
      }
    };
  }

  /* ---------- 元件狀態 ---------- */
  function EnrichBox(el, ctx) {
    this.el = el;
    this.ctx = ctx || {};
    this.api = this.ctx.api || defaultApi();
    this.state = {
      questionId: null,
      cards: [],
      candidates: [],
      sources: [],
      loading: false,
      message: null,
      messageKind: 'info' // info|ok|warn|err
    };
  }

  EnrichBox.prototype.setMessage = function (text, kind) {
    this.state.message = text || null;
    this.state.messageKind = kind || 'info';
  };

  EnrichBox.prototype.isAccepted = function (c) {
    return c.status === 'official' || c.status === 'cross-checked';
  };

  // 即時讀取瀏覽器連線狀態（navigator.onLine）；取不到時退回建構時注入的 ctx.isOnline，
  // 供測試框架直接覆寫。離線時「取得官方說法」停用並就地顯示原因，不因挂载時曾經在線而殘留可點狀態。
  EnrichBox.prototype.liveOffline = function () {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') return !navigator.onLine;
    } catch (e) { /* 略過，使用 ctx 備援 */ }
    return this.ctx && this.ctx.isOnline === false;
  };

  EnrichBox.prototype.render = function () {
    var s = this.state;
    if (!this.el) return;
    this.el.classList.add('enrich-box');

    var html = [];
    var serverMissing = this.ctx.serverAvailable === false;
    var offline = this.liveOffline();
    var canFetch = !s.loading && !offline && !serverMissing;
    // 工單1：外層摺疊鈕已承載標題「線上補強・來源查證」，body 頂部只留動作按鈕
    html.push('<div class="enrich-head">');
    html.push('<button class="enrich-btn primary" data-act="fetch" ' + (canFetch ? '' : 'disabled') + '>取得官方說法</button>');
    html.push('</div>');

    if (serverMissing) {
      html.push('<div class="enrich-note warn">本離線包未附線上補強模組，此功能在無外部網路時無法使用；請直接使用上方解析中的已採納知識卡與法條連結作為替代。</div>');
    } else if (offline) {
      html.push('<div class="enrich-note warn">目前為離線模式，無法取得官方來源；已採納的官方卡片仍可瀏覽。</div>');
    }
    if (s.message) {
      html.push('<div class="enrich-note ' + esc(s.messageKind) + '">' + esc(s.message) + '</div>');
    }
    if (s.loading) {
      html.push('<div class="enrich-note">正在查詢官方一級來源，請稍候…</div>');
    }

    // 已採納（official / cross-checked）題目下方顯示區
    var accepted = s.candidates.filter(this.isAccepted.bind(this))
      .concat(s.cards.filter(this.isAccepted.bind(this)))
      .filter(function (c, i, arr) { return arr.findIndex(function (x) { return x.id === c.id; }) === i; });

    if (accepted.length) {
      html.push('<div class="enrich-section-title">已採納內容 · 來自官方來源（僅 official／cross-checked 可進入複習排程）</div>');
      accepted.forEach((function (c) { html.push(this.renderCard(c, true)); }).bind(this));
    }

    // 候選（pending / rejected）清單
    var pending = s.candidates.filter(function (c) { return c.status === 'pending' || c.status === 'rejected'; });
    if (pending.length) {
      html.push('<div class="enrich-section-title">候選知識卡（待審核；未採納不會進入複習排程）</div>');
      pending.forEach((function (c) { html.push(this.renderCard(c, false)); }).bind(this));
    } else if (!accepted.length && !s.loading && serverMissing) {
      html.push('<div class="enrich-empty">目前沒有可線上查詢的官方候選卡；上方解析中的法條連結與已採納知識卡可直接點閱。</div>');
    } else if (!accepted.length && !s.loading) {
      html.push('<div class="enrich-empty">尚無候選卡。點「取得官方說法」由後端查詢官方一級來源；若無相符一級來源，會如實回報「查無一級來源」。</div>');
    }

    // 來源狀態摘要（不可達／待查來源）
    var blocked = s.sources.filter(function (x) { return x.status !== 'available'; });
    if (blocked.length) {
      html.push('<div class="enrich-section-title">來源狀態（僅 available 來源產卡）</div>');
      blocked.slice(0, 8).forEach(function (x) {
        html.push('<div class="enrich-note warn">· ' + esc(x.name) + '：' + esc(x.status) +
          (x.reason ? '（' + esc(x.reason) + '）' : '') + '；此來源目前無法取得，不會產生卡片。</div>');
      });
    }

    this.el.innerHTML = html.join('');
    this.bindEvents();
  };

  EnrichBox.prototype.renderCard = function (c, accepted) {
    var age = ageDays(c.retrieved_at);
    var overdue = age !== null && age > RECHECK_DAYS;
    var badgeCls = c.status === 'official' ? 'official'
      : c.status === 'cross-checked' ? 'cross'
      : c.status === 'rejected' ? 'rejected' : 'status';
    var out = [];
    out.push('<div class="enrich-card ' + (accepted ? 'accepted' : '') + '" data-card="' + esc(c.id) + '">');
    out.push('<div class="enrich-badges">');
    out.push('<span class="enrich-chip type">來源類型：' + esc(TYPE_LABEL[c.source_type] || '其他') + '</span>');
    out.push('<span class="enrich-chip ' + badgeCls + '">' + esc(STATUS_LABEL[c.status] || c.status) + '</span>');
    if (overdue) out.push('<span class="enrich-chip recheck">需複查（已 ' + age + ' 天 > ' + RECHECK_DAYS + ' 天，法規卡請人工確認修正情形；系統不自動刪卡）</span>');
    if (c.cross_sources && c.cross_sources.length) out.push('<span class="enrich-chip cross">交叉來源 ×' + c.cross_sources.length + '</span>');
    out.push('</div>');

    out.push('<div class="enrich-card-title">' + esc(c.title || '（未命名知識卡）') + '</div>');
    out.push('<div class="enrich-card-body">' + esc(c.body || '') + '</div>');

    if (c.quote) {
      out.push('<div class="enrich-quote">原文摘錄／條號：' + esc(c.quote) + '</div>');
    }
    out.push('<div class="enrich-meta">');
    out.push('<div>發布機關：' + esc(c.publisher || '未標示發布機關') + '</div>');
    out.push('<div>取回時間：' + esc(fmtIso(c.retrieved_at || c.fetched_at)) + '</div>');
    if (c.version_note) out.push('<div>版本／條號：' + esc(c.version_note) + '</div>');
    if (c.verified_by) out.push('<div>驗證紀錄：' + esc(c.verified_by) + '（' + esc(fmtIso(c.verified_at)) + '）</div>');
    if (c.source_url) {
      out.push('<div>來源連結：<a href="' + esc(c.source_url) + '" target="_blank" rel="noopener noreferrer">開啟官方原文 ↗</a></div>');
    } else {
      out.push('<div>來源連結：—（缺少 source_url）</div>');
    }
    out.push('</div>');

    // 採納／忽略按鈕：無 source_url 不得採納
    out.push('<div class="enrich-actions">');
    if (c.status !== 'rejected') {
      if (c.source_url && /^https?:\/\//i.test(c.source_url)) {
        out.push('<button class="enrich-btn primary" data-act="accept" data-id="' + esc(c.id) + '">採納</button>');
      } else {
        out.push('<button class="enrich-btn" disabled>採納</button>');
        out.push('<span class="enrich-chip rejected">無來源，不得採納（缺少可驗證 source_url）</span>');
      }
      out.push('<button class="enrich-btn ghost" data-act="reject" data-id="' + esc(c.id) + '">忽略</button>');
    } else {
      out.push('<button class="enrich-btn" data-act="undo-reject" data-id="' + esc(c.id) + '">取消忽略</button>');
    }
    out.push('</div>');

    if (c.cross_sources && c.cross_sources.length) {
      out.push('<div class="enrich-extra">交叉來源：' + c.cross_sources.map(function (x) {
        return '<a href="' + esc(x.source_url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.publisher) + '</a>';
      }).join('、') + '</div>');
    }
    if (c.field_diff && c.field_diff.length) {
      out.push('<div class="enrich-extra">差異註記：' + esc(c.field_diff.map(function (f) { return f.note; }).join(' ')) + '</div>');
    }
    out.push('</div>');
    return out.join('');
  };

  EnrichBox.prototype.bindEvents = function () {
    var self = this;
    var nodes = this.el.querySelectorAll('[data-act]');
    Array.prototype.forEach.call(nodes, function (btn) {
      btn.onclick = function () {
        var act = btn.getAttribute('data-act');
        if (act === 'fetch') self.fetchCandidates();
        if (act === 'accept' || act === 'reject' || act === 'undo-reject') {
          self.actCard(btn.getAttribute('data-id'), act);
        }
      };
    });
  };

  EnrichBox.prototype.loadSources = function () {
    var self = this;
    return this.api.get(ENDPOINTS.sources).then(function (res) {
      self.state.sources = (res && res.sources) || [];
    }).catch(function () {
      self.state.sources = [];
    });
  };

  EnrichBox.prototype.fetchCandidates = function () {
    var self = this;
    if (!this.state.questionId) {
      this.setMessage('請先選擇題目，再取得官方說法。', 'warn');
      this.render();
      return;
    }
    if (this.ctx.serverAvailable === false) {
      this.setMessage('本離線包未附線上補強模組，此功能在無外部網路時無法使用；上方已採納知識卡與法條連結可直接使用。', 'warn');
      this.render();
      return Promise.resolve();
    }
    if (this.liveOffline()) {
      this.setMessage('目前為離線模式，無法取得官方來源；已採納的官方卡片仍可瀏覽。', 'warn');
      this.render();
      return Promise.resolve();
    }
    this.state.loading = true;
    this.setMessage(null);
    this.render();
    return this.api.post(ENDPOINTS.candidates, { questionId: this.state.questionId })
      .then(function (res) {
        if (!res) throw new Error('後端未回應');
        if (res.error && (!res.candidates || !res.candidates.length)) {
          self.setMessage(res.error, res.error.indexOf('離線') >= 0 ? 'warn' : 'warn');
          if (res.sources_status) {
            self.state.sources = self.state.sources.concat(res.sources_status);
          }
        } else {
          self.state.candidates = (res.candidates || []).concat(self.state.candidates.filter(function (c) {
            return c.status === 'rejected';
          }));
          if (!res.candidates || !res.candidates.length) {
            self.setMessage('本次未取得符合條件的官方一級來源卡片。', 'warn');
          } else {
            self.setMessage('已取得 ' + res.candidates.length + ' 張候選卡，請逐張查驗原文後再採納。', 'ok');
          }
        }
      })
      .catch(function (e) {
        self.setMessage('離線或模組連線失敗，無法取得官方來源：' + (e && e.message ? e.message : e), 'err');
      })
      .finally(function () {
        self.state.loading = false;
        self.render();
      });
  };

  EnrichBox.prototype.actCard = function (cardId, act) {
    var self = this;
    if (act === 'accept') {
      return this.api.post(ENDPOINTS.accept, { cardId: cardId }).then(function (res) {
        if (res && res.ok) {
          var c = self.state.candidates.find(function (x) { return x.id === cardId; });
          if (c) c.status = res.card.status;
          self.setMessage('已採納並寫入正式內容包（content_version：' + res.content_version + '）。', 'ok');
        } else {
          self.setMessage('未採納：' + (res && res.error ? res.error : '校驗失敗'), 'err');
        }
      }).catch(function (e) {
        self.setMessage('採納要求傳送失敗：' + (e && e.message ? e.message : e), 'err');
      }).finally(function () { self.refreshCards(); });
    }
    if (act === 'reject') {
      return this.api.post(ENDPOINTS.reject, { cardId: cardId }).then(function (res) {
        if (res && res.ok) {
          var c = self.state.candidates.find(function (x) { return x.id === cardId; });
          if (c) c.status = 'rejected';
          self.setMessage('已標記忽略，該卡不會進入複習排程。', 'info');
        }
      }).catch(function (e) {
        self.setMessage('忽略操作失敗：' + (e && e.message ? e.message : e), 'err');
      }).finally(function () { self.render(); });
    }
    if (act === 'undo-reject') {
      var c = this.state.candidates.find(function (x) { return x.id === cardId; });
      if (c) { c.status = 'pending'; this.render(); }
      return Promise.resolve();
    }
  };

  EnrichBox.prototype.refreshCards = function () {
    var self = this;
    var q = this.state.questionId ? '?questionId=' + encodeURIComponent(this.state.questionId) : '';
    return this.api.get(ENDPOINTS.cards + q).then(function (res) {
      self.state.cards = (res && res.cards) || [];
      self.render();
    }).catch(function () { self.render(); });
  };

  EnrichBox.prototype.focusQuestion = function (q) {
    var id = q && (q.id || q.questionId);
    this.state.questionId = id;
    this.state.candidates = [];
    this.setMessage(null);
    if (!id) {
      this.setMessage('目前未選取題目，請先聚焦題目後再查詢官方來源。', 'info');
      this.render();
      return;
    }
    this.render();
    Promise.all([this.loadSources(), this.refreshCards()]);
  };

  /* ---------- 公開 API ---------- */
  var mounted = null;

  window.Enrich = {
    mount: function (el, ctx) {
      try {
        injectStyle();
        mounted = new EnrichBox(el, ctx);
        mounted.render();
        mounted.loadSources();
        // 連線狀態即時切換時重繪一次，讓按鈕 disabled 與離線原因文字跟著 navigator.onLine 更新。
        if (!window.__tleEnrichNetBound) {
          window.__tleEnrichNetBound = true;
          window.addEventListener('offline', function () { if (mounted) mounted.render(); });
          window.addEventListener('online', function () { if (mounted) mounted.render(); });
        }
        return mounted;
      } catch (e) {
        if (el) {
          el.innerHTML = '<div class="enrich-box"><div class="enrich-note err">知識補強模組載入失敗：' +
            esc(e && e.message ? e.message : e) + '；主程式應 try/catch 容許本模組不存在。</div></div>';
        }
        return null;
      }
    },
    onQuestionFocus: function (q) {
      if (mounted) mounted.focusQuestion(q);
    },
    // 供測試／除錯存取內部狀態
    _getInstance: function () { return mounted; }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = window.Enrich;
  }
})();
