// AI 助教：關鍵字找影片段落（瀏覽器端）＋ KEYPOINT／易混構造比較（GAS 呼叫 Claude）
import { gas, getSession, esc, fmtTime, parseYouTube, regionName, GLOSSARY } from "./common.js";
import { expandQuery, searchCatalog, applyAliases, CN_NAMES, ROMAN_OF } from "./search.js";
import { normEn } from "./glossary.js";

export const AI_NOTE = "AI 生成內容僅供參考，請以講義與 Dissector 為準";

/** 先回傳影片段落（立即），再回傳 AI 的 KEYPOINT（數秒） */
export async function runAsk(q, units, cb) {
  const qa = applyAliases(q); // CN7、第七對腦神經 → Facial n.
  const terms = expandQuery(qa, GLOSSARY);
  const hits = searchCatalog(units, terms, qa.trim());
  const base = { q, terms, videos: hits.videos, units: hits.units };
  const target = pickTarget(qa, terms);
  if (!target.length) { // 名稱不完整：先請學生選一個構造，避免 AI 猜錯
    const choices = terms.filter((t) => t.zh).slice(0, 8);
    cb({ ...base, choices }, { pending: false });
    return;
  }
  cb(base, { pending: true });
  try {
    const ai = await gas({
      action: "ask",
      token: getSession()?.token,
      q: qa,
      terms: target.map(({ en, zh }) => ({ en, zh })),
      videoContext: hits.videos.filter((v) => v.t || v.label).slice(0, 8).map((v) => ({ title: v.videoTitle, time: v.time, label: v.label })),
      unitContext: hits.units.slice(0, 3).map((u) => ({ title: u.title, structures: units.find((x) => x.id === u.unitId)?.structures || "" })),
    });
    cb({ ...base, ai }, { pending: false });
  } catch (e) {
    cb({ ...base, aiError: e.message }, { pending: false });
  }
}

/** 找出學生要問的構造：完整中文名稱或完整英文名稱；只打一部分就回傳空陣列 */
function pickTarget(q, terms) {
  const withZh = terms.filter((t) => t.zh);
  const zhExact = withZh.filter((t) => q.includes(t.zh));
  if (zhExact.length) return zhExact.slice(0, 2);
  if (withZh.length === 1) return withZh;
  const n = normEn(q.replace(/[㐀-鿿]/g, " "));
  if (!n) return [];
  const enExact = withZh.filter((t) => t.norm === n || t.norm === n.replace(/s$/, ""));
  if (enExact.length) return enExact.slice(0, 1);
  const starts = withZh.filter((t) => t.norm.startsWith(n));
  if (starts.length === 1) return starts;
  if (!withZh.length && n.length >= 4) return [{ en: q.trim(), zh: "" }]; // 對照表沒有的構造，直接問 AI
  return [];
}

function videoHref(v) {
  return `#/unit/${v.unitId}?v=${v.v}${v.t ? `&t=${v.t}` : ""}`;
}

/** 答案卡片 HTML */
export function resultHtml(r, { pending = false, compact = false } = {}) {
  if (!r) return "";
  const parts = [];
  if (r.terms?.length && !r.choices) parts.push(`<div class="ai-terms">${r.terms.slice(0, 6).map((t) => `<span class="term">${esc(t.en)}${t.zh ? ` <b>${esc(t.zh)}</b>` : ""}</span>`).join("")}</div>`);

  // 影片段落
  const vids = r.videos || [];
  parts.push(`<div class="ai-sec"><div class="ai-sec-title">🎬 影片段落</div>${vids.length ? vids.map((v, i) => `
      <a class="ai-video" href="${videoHref(v)}" data-video="${i}">
        <span class="ts">${v.time ? esc(v.time) : "▶"}</span>
        <span><b>${esc(v.videoTitle)}</b>${v.label ? `｜${esc(v.label)}` : ""}<br><small>${esc(v.unitTitle)}</small></span>
      </a>`).join("") + `<div class="ai-player hidden"></div>` : `<p class="muted small">目前還沒有影片標註這個構造的時間點。</p>`}</div>`);

  // 所屬單元
  if (r.units?.length) {
    parts.push(`<div class="ai-sec"><div class="ai-sec-title">📋 所屬單元</div>${compact
      ? r.units.slice(0, 4).map((u) => `<a class="pill" href="#/unit/${u.unitId}">${esc(u.title)}</a>`).join("")
      : r.units.map((u) => `<div class="ai-unit"><a href="#/unit/${u.unitId}">${esc(u.title)}</a> <span class="region-chip region-${u.region}">${esc(regionName(u.region))}</span></div>`).join("")}</div>`);
  }

  // AI：KEYPOINT 與易混構造
  if (r.choices) {
    parts.push(`<div class="ai-sec"><div class="ai-sec-title">🤔 你要查的是哪一個構造？</div>${r.choices.length
      ? r.choices.map((t) => `<button class="pick-btn" data-pick="${esc(t.en)}">${esc(t.en)} ${esc(t.zh)}</button>`).join(" ")
      : `<p class="muted small">找不到這個構造，請輸入完整名稱，例如「舌神經」或 Lingual n.。</p>`}</div>`);
  }
  if (r.ai) {
    const a = r.ai;
    parts.push(`<div class="ai-sec kp"><div class="ai-sec-title">⭐ KEYPOINT${a.structure ? `：${esc(a.structure)}${a.zh ? ` <span class="zh">${esc(a.zh)}</span>` : ""}` : ""}</div>
      <ul class="kp-list">${(a.keypoints || []).map((k) => `<li>${cite(k)}</li>`).join("")}</ul>
      <p class="ai-disclaimer">${AI_NOTE}</p></div>`);
    if (a.compare?.length) {
      parts.push(`<div class="ai-sec kp"><div class="ai-sec-title">⚖️ 易混構造比較</div>
        <ul class="kp-list">${a.compare.map((c) => `<li>${cite(c)}</li>`).join("")}</ul>
        <p class="ai-disclaimer">${AI_NOTE}</p></div>`);
    }
    if (a.sources) parts.push(`<div class="small muted">參考：${esc(a.sources)}</div>`);
  } else if (pending) {
    parts.push(`<div class="ai-answer pending"><span class="dots"></span> AI 助教整理 KEYPOINT 與易混構造中…（第一次查詢約 10–20 秒）</div>`);
  } else if (r.aiError) {
    parts.push(`<div class="ai-notice">${esc(r.aiError)}</div>`);
  }
  return parts.join("");
}

// 「…［Dissector p.253］」→ 灰色小標
function cite(text) {
  return esc(text).replace(/［([^］]+)］/g, '<span class="cite">$1</span>').replace(/^([^：]{2,60} vs [^：]{2,60})：/, "<b>$1</b>：");
}

/** 綁定卡片中的影片連結（首頁可直接在卡片內播放） */
export function bindResult(el, r, { inlinePlayer = false, onPick } = {}) {
  if (!r) return;
  el.querySelectorAll("[data-pick]").forEach((b) => (b.onclick = () => onPick && onPick(b.dataset.pick)));
  el.querySelectorAll("[data-video]").forEach((a) => a.addEventListener("click", (e) => {
    const v = r.videos[+a.dataset.video];
    if (!v || !inlinePlayer) return;
    e.preventDefault();
    const yt = parseYouTube(v.url);
    const box = el.querySelector(".ai-player");
    if (!yt || !box) { location.hash = videoHref(v); return; }
    box.classList.remove("hidden");
    box.innerHTML = `<div class="player-wrap"><iframe src="https://www.youtube.com/embed/${yt.id}?start=${v.t || 0}&autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>
      <div class="small muted">${esc(v.unitTitle)}｜${esc(v.videoTitle)}${v.t ? `，從 ${fmtTime(v.t)} 開始` : ""}　<a href="${videoHref(v)}">到單元頁觀看 →</a></div>`;
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }));
}

// =====================================================================
//  首頁大搜尋框
// =====================================================================
export function heroAskHtml() {
  return `
    <form class="ask-box" id="askForm">
      <input id="askInput" placeholder="輸入構造名稱，中英文或腦神經編號都可以（例：舌神經、Chorda tympani n.、CN7）" autocomplete="off" />
      <button class="btn primary" type="submit">搜尋</button>
    </form>
    <div class="ask-quick">
      ${["舌神經", "Chorda tympani n.", "CN12", "Pudendal n.", "Cricothyroid m."].map((x) => `<button class="chip-btn" data-q="${esc(x)}">${esc(x)}</button>`).join("")}
      <span class="muted small">會列出影片段落、所屬單元、KEYPOINT 與易混構造比較</span>
    </div>
    <div class="card ai-card hidden" id="askResult"></div>`;
}

export function bindHeroAsk(getUnits) {
  const form = document.getElementById("askForm"), input = document.getElementById("askInput"), out = document.getElementById("askResult");
  const go = async (q = input.value.trim()) => {
    if (!q) { input.focus(); return; }
    out.classList.remove("hidden");
    await runAsk(q, getUnits(), (r, st) => {
      if (!out.isConnected) return;
      out.innerHTML = `<div class="ai-card-head">「${esc(q)}」</div>` + resultHtml(r, { pending: st.pending });
      bindResult(out, r, { inlinePlayer: true, onPick: (x) => { input.value = x; go(x); } });
    });
  };
  form.onsubmit = (e) => { e.preventDefault(); go(); };
  attachAutocomplete(input, getUnits, (v) => go(v));
  document.querySelectorAll(".ask-quick [data-q]").forEach((b) => (b.onclick = () => { input.value = b.dataset.q; go(b.dataset.q); }));
  return go;
}

// =====================================================================
//  右下角浮動 AI 助教
// =====================================================================
export function initAssistant(getUnits) {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <button class="fab" id="fab" aria-label="AI 助教"><span>💬</span> AI 助教</button>
    <section class="assistant hidden" id="assistant" aria-label="AI 助教">
      <header><b>AI 助教</b><span class="ctx"></span><button class="icon-btn" id="asClose" aria-label="關閉">✕</button></header>
      <div class="as-body" id="asBody">
        <div class="as-msg bot">輸入構造名稱（中英文都可以），我會告訴你：<br>🎬 在哪部影片的幾分幾秒<br>📋 屬於哪個單元<br>⭐ 跑台辨認 KEYPOINT<br>⚖️ 容易搞混的構造怎麼分</div>
      </div>
      <form class="as-input" id="asForm"><input id="asInput" placeholder="例如：舌咽神經、Lingual n." autocomplete="off" /><button class="btn primary small">送出</button></form>
    </section>`;
  document.body.appendChild(wrap);
  const panel = document.getElementById("assistant"), body = document.getElementById("asBody"), input = document.getElementById("asInput");
  document.getElementById("fab").onclick = () => { panel.classList.toggle("hidden"); if (!panel.classList.contains("hidden")) input.focus(); };
  document.getElementById("asClose").onclick = () => panel.classList.add("hidden");

  const send = async (q) => {
    if (!q) return;
    body.insertAdjacentHTML("beforeend", `<div class="as-msg user">${esc(q)}</div>`);
    const box = document.createElement("div");
    box.className = "as-msg bot";
    body.appendChild(box);
    await runAsk(q, getUnits(), (r, st) => {
      box.innerHTML = resultHtml(r, { pending: st.pending, compact: true });
      bindResult(box, r, { onPick: send });
      body.scrollTop = body.scrollHeight;
    });
  };
  document.getElementById("asForm").onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); input.value = ""; send(q); };
  attachAutocomplete(input, getUnits, (v) => { input.value = ""; send(v); }, { up: true });
  return { open: (q) => { panel.classList.remove("hidden"); send(q); } };
}

// =====================================================================
//  自動選字：輸入時列出符合的構造（考試範圍內的排前面）
// =====================================================================
let SUGGEST = null;
function suggestIndex(units) {
  if (SUGGEST && SUGGEST.n === units.length) return SUGGEST.list;
  const exam = " " + units.map((u) => normEn(u.structures || "").replace(/\n/g, " ")).join(" ") + " ";
  const list = GLOSSARY.map((e) => ({ en: e.en, zh: e.zh || [], norm: normEn(e.en), exam: exam.includes(" " + normEn(e.en) + " ") }));
  SUGGEST = { n: units.length, list };
  return list;
}
const CJK_RE = /[㐀-鿿]/;
function suggestions(q, units) {
  q = q.trim();
  if (!q) return [];
  const out = [];
  const qa = applyAliases(q);
  if (qa !== q) { // 腦神經編號
    const e = GLOSSARY.find((g) => normEn(g.en) === normEn(qa));
    if (e) out.push({ en: e.en, zh: e.zh?.[0] || "", hint: q.toUpperCase(), score: -1 });
  }
  const list = suggestIndex(units);
  if (CJK_RE.test(q)) {
    for (const e of list) {
      const i = e.zh.findIndex((z) => z.includes(q));
      if (i >= 0) out.push({ en: e.en, zh: e.zh[0], useZh: true, score: (e.zh[i].startsWith(q) ? 0 : 2) + (e.exam ? 0 : 4) + e.zh[i].length / 100 });
    }
  } else {
    const n = normEn(q);
    if (n.length < 2) return out;
    for (const e of list) {
      const words = " " + e.norm;
      const pos = e.norm.startsWith(n) ? 0 : words.includes(" " + n) ? 1 : e.norm.includes(n) ? 3 : -1;
      if (pos >= 0) out.push({ en: e.en, zh: e.zh[0] || "", score: pos + (e.exam ? 0 : 4) + e.en.length / 100 });
    }
    const m = q.match(/^(?:cn|cranial\s*nerve)\s*$/i); // 只打 CN：列出 12 對腦神經
    if (m) CN_NAMES.slice(1).forEach((en, i) => { const e = GLOSSARY.find((g) => g.en === en); out.push({ en, zh: e?.zh?.[0] || "", hint: "CN " + ROMAN_OF[i + 1], score: -1 + i / 100 }); });
  }
  const seen = new Set();
  return out.sort((a, b) => a.score - b.score).filter((x) => !seen.has(x.en) && seen.add(x.en)).slice(0, 8);
}

/** 幫輸入框加上自動選字；選了就呼叫 onChoose(文字) */
export function attachAutocomplete(input, getUnits, onChoose, { up = false } = {}) {
  const box = document.createElement("div");
  box.className = "suggest hidden" + (up ? " up" : "");
  input.parentElement.style.position = "relative";
  input.parentElement.appendChild(box);
  let items = [], active = -1;
  const close = () => { box.classList.add("hidden"); active = -1; };
  const render = () => {
    box.innerHTML = items.map((s, i) => `<button type="button" class="sg${i === active ? " on" : ""}" data-i="${i}">${s.hint ? `<span class="sg-hint">${esc(s.hint)}</span>` : ""}<b>${esc(s.en)}</b> <span>${esc(s.zh)}</span></button>`).join("");
    box.classList.toggle("hidden", !items.length);
  };
  const choose = (i) => { const s = items[i]; if (!s) return; const v = s.useZh && s.zh ? s.zh : s.en; input.value = v; close(); onChoose(v); };
  input.addEventListener("input", () => { items = suggestions(input.value, getUnits()); active = -1; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.isComposing || box.classList.contains("hidden")) return;
    if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % items.length; render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + items.length) % items.length; render(); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); choose(active); }
    else if (e.key === "Escape") close();
  });
  box.addEventListener("mousedown", (e) => { const b = e.target.closest(".sg"); if (b) { e.preventDefault(); choose(+b.dataset.i); } });
  input.addEventListener("blur", () => setTimeout(close, 150));
  input.form?.addEventListener("submit", close);
}
