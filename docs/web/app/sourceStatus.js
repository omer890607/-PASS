/*
 * sourceStatus.js — F1「查看來源（n）」狀態徽章的純判定函式（可測試、無 DOM 相依）
 * 三態定義（規格：全實查／含推論／無來源）：
 *   verified_all  全實查   ：至少一個外部來源，且沒有任何「推論」標籤
 *   has_inference 含推論  ：至少一個外部來源，且存在「推論」標籤（官方題無段落標籤，永遠不會進此態）
 *   no_source      無來源   ：沒有任何外部來源（按鈕 disabled，顯示「此題無外部來源」）
 * 計算來源：
 *   真題題目頁：q.source（resolveSource 結果：url/pdf/has_provenance）＋ citations[].url
 *   導讀詳情：r.sources[].url ＋ r.sections[].tag ＋ r.traps[].tag
 * 本模組只做判定，不渲染、不讀 DOM；引文、連結、標籤文字一律由 ui.js 既有模板原樣輸出，本檔不變更內容。
 * UMD：瀏覽器 window.TleSourceStatus；Node module.exports 供單元測試。
 */
'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TleSourceStatus = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const STATES = {
    VERIFIED_ALL: 'verified_all',
    HAS_INFERENCE: 'has_inference',
    NO_SOURCE: 'no_source'
  };

  // 徽章對應的 CSS class（沿用 styles.css 既有 reading-tag 配色，不新增 indigo/purple）
  const BADGE_CLASS = {
    verified_all: 'verified',
    has_inference: 'inference',
    no_source: 'missing'
  };
  const LABEL = {
    verified_all: '全實查',
    has_inference: '含推論',
    no_source: '無來源'
  };

  /** 來源物件是否具備「外部可點開」證據：url、pdf 或 provenance 旗標任一即可 */
  function hasExternalEvidence(s) {
    return !!(s && (s.url || s.pdf || s.has_provenance));
  }

  /**
   * 核心純函式
   * @param {object} input
   * @param {Array}  input.sources 來源物件清單（真題 source / citations；導讀 r.sources）
   * @param {Array}  input.tags    段落標籤清單（導讀 sections[].tag、traps[].tag；真題傳 []）
   * @returns {{state:string,label:string,badge:string,count:number,has_inference:boolean,source_count:number,tag_counts:object}}
   */
  function evaluate(input) {
    const sources = Array.isArray(input && input.sources) ? input.sources : [];
    const tags = Array.isArray(input && input.tags) ? input.tags : [];
    const linkCount = sources.filter(hasExternalEvidence).length;
    const tagCounts = {};
    tags.forEach(t => { if (t) tagCounts[t] = (tagCounts[t] || 0) + 1; });
    const hasInference = Object.prototype.hasOwnProperty.call(tagCounts, '推論');

    let state;
    if (linkCount === 0) state = STATES.NO_SOURCE;
    else if (hasInference) state = STATES.HAS_INFERENCE;
    else state = STATES.VERIFIED_ALL;

    return {
      state,
      label: LABEL[state],
      badge: BADGE_CLASS[state],
      count: linkCount,                 // 按鈕上的 n＝外部來源連結／PDF 數
      has_inference: hasInference,
      source_count: sources.length,
      tag_counts: tagCounts
    };
  }

  /** 真題題目頁（含答後 citations）便捷判定 */
  function questionStatus(q) {
    const sources = [];
    if (q && q.source) sources.push(q.source);
    (Array.isArray(q && q.citations) ? q.citations : []).forEach(c => {
      if (c && c.url) sources.push({ url: c.url });
    });
    return evaluate({ sources, tags: [] });
  }

  /** 導讀詳情便捷判定：頂層 sources ＋ sections/traps 標籤 */
  function readingStatus(r) {
    if (!r) return evaluate({ sources: [], tags: [] });
    const tags = [];
    (Array.isArray(r.sections) ? r.sections : []).forEach(s => tags.push(s && s.tag));
    (Array.isArray(r.traps) ? r.traps : []).forEach(t => tags.push(t && t.tag));
    return evaluate({ sources: Array.isArray(r.sources) ? r.sources : [], tags });
  }

  return { evaluate, questionStatus, readingStatus, STATES, BADGE_CLASS, LABEL };
});
