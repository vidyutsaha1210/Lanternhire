// Shows the extension's own screens in the browser's language. English is the source text: nothing changes for English,
// and anything without a translation stays in English. Job text, names, saved notes and letter drafts are never translated.
(function (root) {
  const LANGS = ["es", "de", "fr", "pt", "hi"];
  function build(entries, lang) {
    const col = LANGS.indexOf(lang) + 1, exact = new Map(), patterns = [];
    if (!col) return null;
    for (const e of entries) {
      const en = e[0].trim(), tr = e[col];
      if (!/\{\d\}/.test(en)) { exact.set(en, tr); continue; }
      const order = [], src = en.split(/(\{\d\})/).map((p) => { const m = p.match(/^\{(\d)\}$/); if (m) { order.push(m[1]); return "([\\s\\S]*?)"; } return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("");
      patterns.push({ re: new RegExp("^" + src + "$"), order, tr, weight: en.replace(/\{\d\}/g, "").length });
    }
    patterns.sort((a, b) => b.weight - a.weight);
    function one(s) {
      if (exact.has(s)) return exact.get(s);
      for (const p of patterns) {
        const m = s.match(p.re); if (!m) continue;
        const got = {}; p.order.forEach((n, i) => { got[n] = text(m[i + 1]); });
        return p.tr.replace(/\{(\d)\}/g, (x, n) => (n in got ? got[n] : x));
      }
      return null;
    }
    // A line built from several sentences is translated sentence by sentence when the whole line is not known.
    function text(raw) {
      const s = String(raw), t = s.trim(); if (!t) return s;
      let out = one(t);
      if (out === null) { const parts = t.split(/(?<=[.!?])\s+/); if (parts.length > 1) { const done = parts.map(one); if (done.some((d) => d !== null)) out = parts.map((p, i) => (done[i] === null ? p : done[i])).join(" "); } }
      return out === null ? s : s.slice(0, s.indexOf(t)) + out + s.slice(s.indexOf(t) + t.length);
    }
    return text;
  }
  const api = { LANGS, build };
  if (typeof module !== "undefined") { module.exports = api; return; }
  root.JC_i18n = api;
  let lang = "";
  try { lang = localStorage.getItem("jc_lang") || ""; } catch (e) {}
  if (!lang) { try { lang = chrome.i18n.getUILanguage(); } catch (e) { lang = navigator.language || ""; } }
  lang = lang.slice(0, 2).toLowerCase();
  const tr = build(root.JC_lang || [], lang);
  if (!tr) return;
  const ATTRS = ["placeholder", "aria-label", "title"];
  const skip = (el) => !el || el.closest("textarea, script, style, [data-notranslate]");
  // What was written here before is never translated again: French "Name :" still looks like "{0}:" and would grow for ever.
  const written = new WeakMap(), writtenAttrs = new WeakMap();
  function textNode(n) { if (skip(n.parentElement) || written.get(n) === n.nodeValue) return; const v = tr(n.nodeValue); if (v !== n.nodeValue) { written.set(n, v); n.nodeValue = v; } }
  function attrs(el) { if (el.closest("[data-notranslate]")) return; const done = writtenAttrs.get(el) || {}; for (const a of ATTRS) { const v = el.getAttribute(a); if (v && done[a] !== v) { const x = tr(v); if (x !== v) { done[a] = x; writtenAttrs.set(el, done); el.setAttribute(a, x); } } } }
  function walk(node) {
    if (node.nodeType === 3) return textNode(node);
    if (node.nodeType !== 1) return;
    attrs(node); node.querySelectorAll("*").forEach(attrs);
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) textNode(n);
  }
  document.documentElement.lang = lang;
  document.title = tr(document.title);
  walk(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "childList") m.addedNodes.forEach(walk);
      else if (m.type === "characterData") textNode(m.target);
      else attrs(m.target);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  const ask = root.confirm; root.confirm = (msg) => ask.call(root, tr(msg));
})(typeof window !== "undefined" ? window : globalThis);
