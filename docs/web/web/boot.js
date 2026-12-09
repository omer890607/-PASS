(() => {
  // src/boot.js
  (function() {
    "use strict";
    const me = document.currentScript && document.currentScript.src;
    const BASE = me ? me.replace(/web\/boot\.js(\?.*)?$/, "") : location.href.replace(/[^/]*$/, "");
    const DEBUG = (() => {
      try {
        return localStorage.getItem("kbgDebug") === "1";
      } catch (e) {
        return false;
      }
    })();
    const log = (...a) => {
      if (DEBUG) console.log("[kbg]", ...a);
    };
    const isStandalone = () => window.navigator.standalone === true || window.matchMedia && matchMedia("(display-mode: standalone)").matches;
    window.KBG_WEB = { base: BASE, standalone: isStandalone() };
    document.documentElement.classList.add("kbg-web");
    if (isStandalone()) document.documentElement.classList.add("kbg-standalone");
    const SW = "serviceWorker" in navigator;
    let reg = null;
    const swReady = !SW ? Promise.resolve(false) : navigator.serviceWorker.register(BASE + "sw.js", { scope: BASE }).then((r) => {
      reg = r;
      if (navigator.serviceWorker.controller) return true;
      let tries = 0;
      try {
        tries = Number(sessionStorage.getItem("kbgSwReload") || 0);
      } catch (e) {
      }
      if (tries >= 2) return false;
      return new Promise((ok) => {
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          try {
            sessionStorage.setItem("kbgSwReload", String(tries + 1));
          } catch (e) {
          }
          location.reload();
          ok("reloading");
        });
        setTimeout(() => ok(false), 15e3);
      });
    }).catch((e) => {
      console.warn("[kbg] Service Worker 註冊失敗", e);
      return false;
    });
    const t0 = Date.now();
    function offerUpdate(w) {
      if (!w) return;
      const go = () => {
        navigator.serviceWorker.addEventListener("controllerchange", () => location.reload());
        w.postMessage({ type: "skipWaiting" });
      };
      if (Date.now() - t0 < 6e3 && !window.__kbgTouched) return go();
      if (document.getElementById("kbgUpdate")) return;
      const b = document.createElement("button");
      b.id = "kbgUpdate";
      b.type = "button";
      b.textContent = "有新版本，點這裡更新";
      b.onclick = go;
      document.body.appendChild(b);
    }
    addEventListener("pointerdown", () => {
      window.__kbgTouched = true;
    }, { once: true, capture: true });
    swReady.then((ok) => {
      if (!reg || ok !== true) return;
      if (reg.waiting) offerUpdate(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const n = reg.installing;
        if (n) n.addEventListener("statechange", () => {
          if (n.state === "installed" && navigator.serviceWorker.controller) offerUpdate(n);
        });
      });
      reg.update().catch(() => {
      });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {
        });
      });
    });
    let worker = null;
    let seq = 0;
    const pend = /* @__PURE__ */ new Map();
    let bootOk, bootNo;
    const booted = new Promise((a, b) => {
      bootOk = a;
      bootNo = b;
    });
    booted.catch(() => {
    });
    async function startServer() {
      const state = await swReady;
      if (state === "reloading") return;
      let build;
      try {
        build = await (await fetch(BASE + "web/build.json", { cache: "no-cache" })).json();
      } catch (e) {
        return fatal("讀不到程式設定（第一次使用需要網路）。");
      }
      window.KBG_WEB.build = build;
      worker = new Worker(BASE + "web/server-worker.js?v=" + encodeURIComponent(build.build));
      worker.addEventListener("message", (e) => onWorker(e.data, build));
      worker.addEventListener("error", (e) => {
        console.error("[kbg] 背景伺服器錯誤", e.message);
      });
      worker.postMessage({ type: "start", base: BASE, build });
    }
    async function fetchPack(build) {
      const r = await fetch(BASE + build.pack.file + "?h=" + build.pack.hash);
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.arrayBuffer();
    }
    async function onWorker(m, build) {
      if (m.type === "log") {
        if (DEBUG || m.level === "error") console[m.level === "error" ? "error" : "log"]("[伺服器]", m.text);
        return;
      }
      if (m.type === "res") {
        const p = pend.get(m.id);
        pend.delete(m.id);
        if (p) p(m);
        return;
      }
      if (m.type === "need-key") {
        showLock(build, m.reason);
        return;
      }
      if (m.type === "need-pack") {
        let buf = null;
        try {
          buf = await fetchPack(build);
        } catch (e) {
          log("題庫更新下載失敗（離線？）", e);
        }
        worker.postMessage({ type: "pack", buf }, buf ? [buf] : []);
        return;
      }
      if (m.type === "bad-key") {
        showLock(build, "bad");
        return;
      }
      if (m.type === "booted") {
        hideLock();
        log("伺服器就緒", m.info);
        bootOk();
        afterBoot(build);
        return;
      }
      if (m.type === "boot-error") {
        fatal(m.error);
        return;
      }
    }
    function afterBoot(build) {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then((v) => log("持久儲存", v)).catch(() => {
      });
      if (reg && reg.active && build.audio && build.audio.length) reg.active.postMessage({ type: "cache-audio", urls: build.audio.map((a) => BASE + a) });
    }
    function fatal(msg) {
      hideLock();
      let el = document.getElementById("kbgFatal");
      if (!el) {
        el = document.createElement("div");
        el.id = "kbgFatal";
        document.body.appendChild(el);
      }
      el.innerHTML = '<b>考必過沒有順利啟動</b><p></p><button type="button">重新載入</button>';
      el.querySelector("p").textContent = String(msg).split("\n")[0].slice(0, 300);
      el.querySelector("button").onclick = () => location.reload();
      bootNo(new Error(msg));
    }
    function showLock(build, reason) {
      let el = document.getElementById("kbgLock");
      if (!el) {
        el = document.createElement("div");
        el.id = "kbgLock";
        el.innerHTML = '<form autocomplete="off"><img alt="" src="' + BASE + 'app/brand/icon-180.png"><h1>考必過</h1><p class="lead">第一次在這支手機使用，請輸入通關密語。之後就不用再輸入。</p><input name="k" type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="通關密語" required><p class="msg" role="alert"></p><button type="submit">開始使用</button>' + (isStandalone() ? "" : '<p class="tip">建議先加到主畫面再輸入：點 Safari 下方的「分享」→「加入主畫面」，之後從主畫面的考必過圖示打開。主畫面和 Safari 分頁的紀錄是分開存的。</p>') + "</form>";
        (document.body || document.documentElement).appendChild(el);
        el.querySelector("form").addEventListener("submit", async (e) => {
          e.preventDefault();
          const input = el.querySelector("input");
          const btn2 = el.querySelector("button");
          const msg = el.querySelector(".msg");
          const k = input.value.trim();
          if (!k) return;
          btn2.disabled = true;
          btn2.textContent = "解開中…";
          msg.textContent = "";
          let buf = null;
          try {
            buf = await fetchPack(build);
          } catch (err) {
            msg.textContent = "下載題庫失敗，請確認有網路再試一次。";
            btn2.disabled = false;
            btn2.textContent = "開始使用";
            return;
          }
          worker.postMessage({ type: "unlock", passphrase: k, buf }, [buf]);
        });
      }
      el.hidden = false;
      const btn = el.querySelector("button");
      btn.disabled = false;
      btn.textContent = "開始使用";
      el.querySelector(".msg").textContent = reason === "bad" ? "通關密語不對，請再試一次。" : reason === "changed" ? "題庫換了新的通關密語，請重新輸入。" : "";
      setTimeout(() => {
        try {
          el.querySelector("input").focus();
        } catch (e) {
        }
      }, 50);
    }
    function hideLock() {
      const el = document.getElementById("kbgLock");
      if (el) el.hidden = true;
    }
    function apiPath(u) {
      const i = u.pathname.indexOf("/api/");
      return i < 0 ? null : u.pathname.slice(i) + u.search;
    }
    async function apiCall(method, path, headers, body) {
      await booted;
      const id = ++seq;
      const t = performance.now();
      const m = await new Promise((ok) => {
        pend.set(id, ok);
        worker.postMessage({ type: "req", id, method, url: path, headers, body }, body ? [body] : []);
      });
      log(method, path, m.status, Math.round(performance.now() - t) + "ms");
      if (method === "POST" && path.split("?")[0] === "/api/track" && m.status === 200) setTimeout(() => location.reload(), 1800);
      return m;
    }
    window.__kbgApi = apiCall;
    const origFetch = window.fetch.bind(window);
    window.fetch = async function(input, init) {
      const req = typeof Request !== "undefined" && input instanceof Request ? input : null;
      let u;
      try {
        u = new URL(req ? req.url : String(input), location.href);
      } catch (e) {
        return origFetch(input, init);
      }
      const path = u.origin === location.origin ? apiPath(u) : null;
      if (!path) return origFetch(input, init);
      const method = String(init && init.method || req && req.method || "GET").toUpperCase();
      const headers = {};
      new Headers(init && init.headers || req && req.headers || {}).forEach((v, k) => {
        headers[k] = v;
      });
      let body = null;
      if (init && init.body != null) body = await new Response(init.body).arrayBuffer();
      else if (req && method !== "GET" && method !== "HEAD") body = await req.arrayBuffer();
      const m = await apiCall(method, path, headers, body);
      return new Response(m.status === 204 || m.status === 304 ? null : m.body, { status: m.status, headers: m.headers });
    };
    function fileName(cd, fallback) {
      const star = /filename\*=UTF-8''([^;]+)/i.exec(cd || "");
      if (star) {
        try {
          return decodeURIComponent(star[1]);
        } catch (e) {
        }
      }
      const plain = /filename="?([^";]+)"?/i.exec(cd || "");
      return plain ? plain[1] : fallback;
    }
    async function download(href) {
      const u = new URL(href, location.href);
      const path = apiPath(u);
      const m = await apiCall("GET", path, {}, null);
      const blob = new Blob([m.body], { type: m.headers["content-type"] || "application/octet-stream" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fileName(m.headers["content-disposition"], path.split("/").pop().split("?")[0] || "download");
      origClick.call(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    }
    const isApiLink = (a) => {
      try {
        const u = new URL(a.href, location.href);
        return u.origin === location.origin && apiPath(u) !== null;
      } catch (e) {
        return false;
      }
    };
    const origClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function() {
      if (this.href && isApiLink(this)) {
        download(this.href).catch((e) => console.error(e));
        return;
      }
      return origClick.call(this);
    };
    document.addEventListener("click", (e) => {
      const a = e.target && e.target.closest && e.target.closest("a[href]");
      if (a && isApiLink(a)) {
        e.preventDefault();
        download(a.href).catch((err) => console.error(err));
      }
    }, true);
    if (SW) navigator.serviceWorker.addEventListener("message", async (e) => {
      const m = e.data || {};
      if (m.type !== "kbg-api" || !e.ports[0]) return;
      try {
        const r = await apiCall(m.method, m.url, m.headers || {}, m.body || null);
        e.ports[0].postMessage(r, [r.body]);
      } catch (err) {
        e.ports[0].postMessage({ status: 503, headers: { "content-type": "text/plain; charset=utf-8" }, body: new TextEncoder().encode("伺服器沒有啟動").buffer });
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && worker) worker.postMessage({ type: "flush", id: 0 });
    });
    startServer().catch((e) => fatal(e && e.message));
  })();
})();
