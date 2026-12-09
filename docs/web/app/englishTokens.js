/*
 * englishTokens.js — F2 英語題「題幹＋選項」分詞純函式（可單元測試、無 DOM 相依）
 * 規格：
 *   1. 保留縮寫 don't / we're / isn't / I'm（含中文鍵盤常見的彎引號 ’）
 *   2. 保留連字號詞 well-known / non-stop / off-peak
 *   3. 剝離外圍標點（逗號、句號、括號、冒號、引號、空白橫線 ______ 等不收）
 *   4. 純數字、純符號（含填空底線）不收；每個合法詞回傳 {surface 原樣, key 小寫鍵}
 *   5. 字間 em/en dash（—、–）視為空白切開；詞內 hyphen 保留
 * 前端把每詞渲染成可點擊 <span data-tok>；後端挖空題也複用本分詞器定位目標詞。
 * UMD：瀏覽器 window.TleTokens；Node module.exports 供單元測試與 server/wordbook.js require。
 */
'use strict';
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TleTokens = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  /** 把中英混雜彎撇號統一成 ASCII '，避免 isn’ t 這類變體被拆開 */
  function normalizeApostrophe(s) {
    return String(s).replace(/[‘’]/g, "'");
  }

  /**
   * 單段文字分詞
   * @param {string} text 題幹或單一選項原文
   * @returns {Array<{surface:string,key:string}>} 出現順序保留，不自行去重
   */
  function tokenizeEnglish(text) {
    if (text === null || text === undefined) return [];
    let s = normalizeApostrophe(text);
    // 字間破折號（em dash —、en dash –）當空白；詞內連字號 - 保留
    s = s.replace(/[—–]/g, ' ');
    const chunks = s.split(/\s+/).filter(Boolean);
    const out = [];
    for (const raw of chunks) {
      // 剝離首尾「非字母、非撇號、非連字號」字元（括號、逗號、句號、冒號、引號等）
      let surface = raw.replace(/^[^A-Za-z'-]+/, '').replace(/[^A-Za-z'-]+$/, '');
      // 清掉首尾多餘撇號（所有格尾巴 citizens'、開頭引號 'hello）
      surface = surface.replace(/^'+/, '').replace(/'+$/, '');
      if (!surface) continue;
      if (!/[A-Za-z]/.test(surface)) continue; // 純數字、純底線、純符號不收
      // 合法形態：字母段，內部僅允許以 ' 或 - 再接字母段
      if (!/^[A-Za-z]+(?:['-][A-Za-z]+)*$/.test(surface)) continue;
      out.push({ surface, key: surface.toLowerCase() });
    }
    return out;
  }

  /** 依 key 去重，保留第一個出現的 surface（大小寫原貌） */
  function uniqueByKey(tokens) {
    const seen = Object.create(null);
    const out = [];
    (tokens || []).forEach(t => {
      if (!t || seen[t.key]) return;
      seen[t.key] = true;
      out.push(t);
    });
    return out;
  }

  /** 題幹＋四選項一次切完；回傳結構保留原文來源，方便前端分區掛 data-tok */
  function tokenizeQuestion(stem, options) {
    const optTokens = {};
    const merged = tokenizeEnglish(stem);
    Object.keys(options || {}).forEach(k => {
      optTokens[k] = tokenizeEnglish(options[k]);
      optTokens[k].forEach(t => merged.push(t));
    });
    return { stem: tokenizeEnglish(stem), options: optTokens, all: merged };
  }

  return { tokenizeEnglish, uniqueByKey, tokenizeQuestion, normalizeApostrophe };
});
