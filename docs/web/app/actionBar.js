/*
 * actionBar.js — F3「選項正下方操作列」純 HTML 產生器（無 DOM、無評分邏輯）
 * 規格：
 *   1. 主按鈕固定 btn-primary：一般題顯示「下一題」，最後一題顯示「完成」；
 *   2. 次按鈕固定 btn-ghost「返回清單」，是否顯示由呼叫端決定；點擊行為仍由 ui.js 既有事件綁定，
 *      本模組只負責版面標籤與 class，不呼叫 API、不寫進度、不計分；
 *   3. 純函式可在 Node 層斷言按鈕狀態（下一題／完成、主次按鈕存在與否）。
 * UMD：瀏覽器 window.TleActionBar；Node module.exports。
 */
'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TleActionBar = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  /** 最後一題主按鈕文案；非最後一題一律「下一題」 */
  function nextButtonLabel(isLast) {
    return !!isLast ? '完成' : '下一題';
  }

  /**
   * 產生操作列 HTML。
   * @param {object} [opts]
   * @param {string} [opts.nextId='qNext'] 主按鈕 id（由呼叫端綁既有切題邏輯）
   * @param {boolean} [opts.isLast=false] 是否最後一題（決定「下一題」或「完成」）
   * @param {boolean} [opts.showReturn=true] 是否顯示「返回清單」次按鈕
   * @param {string} [opts.returnId='actionExit'] 次按鈕 id
   * @param {string} [opts.noteHtml=''] 選用提示小字（呼叫端應先 esc；本模組不轉義）
   * @returns {string} 操作列 HTML 片段
   */
  function actionBarHtml(opts) {
    opts = opts || {};
    const nextId = opts.nextId || 'qNext';
    const returnId = opts.returnId || 'actionExit';
    const label = nextButtonLabel(!!opts.isLast);
    const showReturn = opts.showReturn !== false;
    const noteHtml = opts.noteHtml || '';
    return (
      '<div class="action-bar" data-action-bar>' +
        '<div class="action-bar-buttons">' +
          `<button type="button" class="btn btn-primary" id="${nextId}">${label}</button>` +
          (showReturn ? `<button type="button" class="btn btn-ghost" id="${returnId}">返回清單</button>` : '') +
        '</div>' +
        (noteHtml ? `<div class="action-bar-note">${noteHtml}</div>` : '') +
      '</div>'
    );
  }

  return { actionBarHtml, nextButtonLabel };
});
