/*
 * foldState.js — 刷題頁「查看解析 / 查看來源」兩顆摺疊鈕共用的輕量狀態機（F1 追加規格）
 * 設計重點：
 *   1. 純記憶體：只放在物件內，不寫 localStorage、不進 紀錄/records.json、不進 wordbook.json。
 *   2. 獨立 key：解析（explain）與來源（source）各自開合，互不干擾；可只開其一。
 *   3. 純函式風格：createFoldState() 回傳一組方法，無 DOM 相依，可直接給 Node 單元測試。
 *   4. UMD：瀏覽器掛 window.TleFolds；Node 環境 module.exports 供測試 require。
 * 注意：導讀版欄目（readingbank）刻意不使用本模組，該頁目的就是完整閱讀，預設全開。
 */
'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TleFolds = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  // 摺疊種類常數：前端組 key 時統一帶後綴，避免解析鈕與來源鈕狀態相撞
  const FOLD_KINDS = {
    EXPLAIN: 'explain', // 查看解析（原文解析＋五層 AI 導讀）
    SOURCE: 'source'    // 查看來源（n）（官方來源、法條引用、導讀來源清單）
  };

  // 組合唯一 key：例 `${qid}:explain`、`${qid}:source`
  function foldKey(qid, kind) {
    return String(qid || '') + ':' + kind;
  }

  function createFoldState() {
    // 內部僅一張 plain object；值 true=展開、false/不存在=收合（預設收合）
    const open = Object.create(null);
    return {
      /** 目前是否展開；預設 false（收合） */
      isOpen(key) { return !!open[key]; },
      /** 切換開合，回傳切換後狀態 */
      toggle(key) { open[key] = !open[key]; return !!open[key]; },
      /** 強制展開 */
      open(key) { open[key] = true; return true; },
      /** 強制收合 */
      close(key) { open[key] = false; return false; },
      /** 清除全部記憶體狀態（例如全新一輪練習；仍不碰任何儲存檔） */
      reset() { for (const k of Object.keys(open)) delete open[k]; },
      /** 除錯／測試用：複製目前開合對應表 */
      snapshot() { return Object.assign({}, open); },
      /** 目前被打開的 key 清單 */
      keys() { return Object.keys(open); }
    };
  }

  return { createFoldState, foldKey, FOLD_KINDS };
});
