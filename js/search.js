// 關鍵字檢索（在瀏覽器執行）：中英文構造名稱 → 影片段落與單元
import { normEn } from "./glossary.js";

const CJK = /[㐀-鿿]/;
/** 把使用者的問題轉成英文檢索詞（中文靠對照表） */
export function expandQuery(q, glossary) {
  const query = String(q || "").trim();
  const terms = new Map(); // norm -> { en, zh }
  const add = (en, zh = "") => { const n = normEn(en); if (n && n.length >= 2) terms.set(n, { en, zh: zh || (terms.get(n)?.zh ?? "") }); };

  if (CJK.test(query)) {
    let rest = query;
    // 先比對最長的中文名稱
    const zhList = [];
    for (const e of glossary) for (const z of e.zh) zhList.push([z, e]);
    zhList.sort((a, b) => b[0].length - a[0].length);
    for (const [z, e] of zhList) {
      if (z.length >= 2 && rest.includes(z)) { add(e.en, e.zh[0]); rest = rest.split(z).join(" "); }
    }
    // 部分中文（例如只打「耳顳」）
    const frag = (rest.match(/[㐀-鿿]{2,}/g) || []).filter((f) => !/^(哪裡|哪一|影片|幾分|幾秒|請問|什麼|如何|怎麼|解剖|步驟|考我|一題|找到|位置|在哪|的|是)$/.test(f));
    for (const f of frag) {
      let n = 0;
      for (const [z, e] of zhList) if (z.includes(f) && n < 6) { add(e.en, e.zh[0]); n++; }
    }
  }
  const en = query.replace(/[㐀-鿿，。？！、]+/g, " ").trim();
  if (/[a-z]{3,}/i.test(en)) {
    add(en);
    const n = normEn(en);
    for (const e of glossary) if (normEn(e.en).includes(n) || (n.length > 5 && n.includes(normEn(e.en)))) { add(e.en, e.zh[0]); }
  }
  return [...terms.entries()].slice(0, 8).map(([norm, v]) => ({ norm, ...v }));
}

function hasPhrase(hay, norm) { return hay.includes(" " + norm + " ") || hay.includes(" " + norm + "s "); }

function categoryOf(lines, idx) {
  for (let i = idx; i >= 0; i--) {
    const m = lines[i].toLowerCase().match(/\b(muscle|nerve|artery|vein|ligament|gland|vessel)s?\b/);
    if (m && !/[a-z]\.\s*$/.test(lines[i].trim())) return m[1];
  }
  return "";
}

/** 搜尋單元與影片 */
export function searchCatalog(units, terms, raw = "") {
  const videos = [], unitHits = [];
  for (const u of units) {
    const lines = String(u.structures || "").split("\n");
    const matched = [];
    lines.forEach((l, i) => {
      const n = " " + normEn(l) + " ";
      if (terms.some((t) => hasPhrase(n, t.norm))) matched.push({ text: l.replace(/^(→\s*)+/, "").trim(), category: categoryOf(lines, i) });
    });
    const titleHit = terms.some((t) => hasPhrase(" " + normEn(u.title) + " ", t.norm));
    (u.videos || []).forEach((v, vi) => {
      let chapterHit = false;
      String(v.chapters || "").split("\n").forEach((l) => {
        const m = l.trim().match(/^(\d{1,2}(?::\d{1,2}){1,2})\s+(.+)$/);
        if (!m) return;
        const n = " " + normEn(m[2]) + " ";
        if (terms.some((t) => hasPhrase(n, t.norm) || (t.zh && m[2].includes(t.zh))) || (raw && m[2].includes(raw))) {
          chapterHit = true;
          videos.push({ unitId: u.id, unitTitle: u.title, v: vi, videoTitle: v.title, t: toSec(m[1]), time: m[1], label: m[2], url: v.url });
        }
      });
      const vt = " " + normEn(`${v.title} ${v.note || ""}`) + " ";
      if (!chapterHit && (terms.some((t) => hasPhrase(vt, t.norm)) || (matched.length && !videos.some((x) => x.unitId === u.id && x.v === vi)))) {
        videos.push({ unitId: u.id, unitTitle: u.title, v: vi, videoTitle: v.title, t: 0, time: "", label: "", url: v.url, weak: !terms.some((t) => hasPhrase(vt, t.norm)) });
      }
    });
    if (matched.length || titleHit || videos.some((x) => x.unitId === u.id && x.t)) unitHits.push({ unitId: u.id, title: u.title, region: u.region, dissector: u.dissector || "", matches: matched.slice(0, 6) });
  }
  videos.sort((a, b) => (a.weak ? 1 : 0) - (b.weak ? 1 : 0) || (b.t ? 1 : 0) - (a.t ? 1 : 0));
  return { videos: videos.slice(0, 8), units: unitHits.slice(0, 8) };
}

function toSec(s) { return String(s).split(":").reduce((a, x) => a * 60 + (parseInt(x, 10) || 0), 0); }

// ---------- 腦神經編號別名：CN7、CN VII、第七對腦神經、腦神經7 → Facial n. ----------
export const CN_NAMES = ["", "Olfactory n.", "Optic n.", "Oculomotor n.", "Trochlear n.", "Trigeminal n.", "Abducent n.", "Facial n.", "Vestibulocochlear n.", "Glossopharyngeal n.", "Vagus n.", "Accessory n.", "Hypoglossal n."];
const CN_V = ["", "Ophthalmic n.", "Maxillary n.", "Mandibular n."];
const ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12 };
export const ROMAN_OF = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
const ZH_NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十一: 11, 十二: 12 };
const toNum = (s) => { s = String(s).toLowerCase(); return /^\d+$/.test(s) ? +s : ROMAN[s] || ZH_NUM[s] || 0; };

/** 把問題裡的腦神經編號換成英文名稱；沒有編號就原樣回傳 */
export function applyAliases(q) {
  let s = String(q || "");
  s = s.replace(/\b(?:CN|cranial\s*nerve)\s*-?\s*(1[0-2]|[1-9]|xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)(?:\s*[-_.]?\s*([123]))?(?![a-z0-9])/gi, (m, n, b) => {
    const k = toNum(n);
    if (k === 5 && b) return CN_V[+b];
    return CN_NAMES[k] || m;
  });
  s = s.replace(/第\s*(十二|十一|十|[一二三四五六七八九]|1[0-2]|[1-9])\s*對\s*(?:腦神經)?/g, (m, n) => CN_NAMES[toNum(n)] || m);
  s = s.replace(/腦神經\s*(1[0-2]|[1-9]|十二|十一|十|[一二三四五六七八九])/g, (m, n) => CN_NAMES[toNum(n)] || m);
  s = s.replace(/\bV([123])\b/g, (m, b) => CN_V[+b]);
  return s;
}
