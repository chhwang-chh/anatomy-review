// 共用：GAS 連線、登入狀態、單元資料、YouTube 網址解析
import { GAS_URL, ORG_NAME, SITE_NAME } from "./config.js";
import { GLOSSARY_TEXT, parseGlossary, makeZhLookup } from "./glossary.js";
import { UNITS as BASE_UNITS, REGIONS } from "./units.js";

export { REGIONS, ORG_NAME, SITE_NAME };
export const configured = /^https:\/\/script\.google\.com\//.test(GAS_URL);
export const GLOSSARY = parseGlossary(GLOSSARY_TEXT);
export const zhOf = makeZhLookup(GLOSSARY);

export function showNotConfigured() {
  document.body.innerHTML = `
    <div class="setup-warning">
      <h2>網站尚未連接 Google Apps Script</h2>
      <p>請打開 <code>js/config.js</code>，把 GAS 網頁應用程式的網址貼在 <code>GAS_URL</code>。</p>
      <p>詳細步驟請看「設定步驟.md」。</p>
    </div>`;
}

/** 呼叫 GAS（用 text/plain 避免 CORS 預檢） */
export async function gas(payload) {
  let res;
  try {
    res = await fetch(GAS_URL, { method: "POST", body: JSON.stringify(payload) });
  } catch { throw new Error("網路連線失敗，請檢查網路後再試。"); }
  let data = {};
  try { data = await res.json(); } catch { throw new Error(`伺服器沒有回應 (${res.status})`); }
  if (data.relogin) { localStorage.removeItem("session"); location.href = "index.html"; }
  if (!data.ok) throw new Error(data.error || "發生錯誤");
  return data;
}

export function getSession() {
  try { return JSON.parse(localStorage.getItem("session") || "null"); } catch { return null; }
}

export async function login(id, pw) {
  const r = await gas({ action: "login", id: String(id).trim(), pw });
  localStorage.setItem("session", JSON.stringify({ id: r.id, token: r.token }));
  return r;
}

export function logout() {
  localStorage.removeItem("session");
  location.href = "index.html";
}

export function requireLogin() {
  const s = getSession();
  if (!s) { location.href = "index.html"; return null; }
  return s;
}

/** 讀取影片資料並併入單元；每 2 分鐘重新整理一次（老師改試算表後自動更新） */
export function watchCatalog(cb, onError) {
  const load = async () => {
    try {
      const { videos } = await gas({ action: "data", token: getSession()?.token });
      cb(mergeVideos(videos));
    } catch (e) { onError ? onError(e) : console.error(e); }
  };
  load();
  const t = setInterval(load, 120000);
  return () => clearInterval(t);
}

function unitFor(name) {
  const n = String(name || "").trim().toLowerCase().replace(/[–—-]/g, "-").replace(/\s+/g, " ");
  return BASE_UNITS.find((u) => u.id === n || u.title.toLowerCase().replace(/[–—-]/g, "-").replace(/\s+/g, " ") === n) ||
    BASE_UNITS.find((u) => n && (u.title.toLowerCase().includes(n) || n.includes(u.title.toLowerCase())));
}

/** 試算表的一列一段落 → 每單元的 videos[{title,url,note,chapters}] */
export function mergeVideos(rows) {
  const units = BASE_UNITS.map((u) => ({ ...u, videos: [] }));
  for (const r of rows || []) {
    const base = unitFor(r.unit);
    if (!base || !r.url) continue;
    const u = units.find((x) => x.id === base.id);
    let v = u.videos.find((x) => x.url === r.url);
    if (!v) { v = { title: r.title || `影片 ${u.videos.length + 1}`, url: r.url, note: "", chapters: "" }; u.videos.push(v); }
    if (r.time && r.label) v.chapters += `${r.time} ${r.label}${r.note ? `｜${r.note}` : ""}\n`;
    else if (r.note && !v.note) v.note = r.note;
  }
  return units;
}

export function sortUnits(units) {
  return [...units].sort((a, b) => (a.order || 0) - (b.order || 0));
}

export function regionName(id) {
  return (REGIONS.find((r) => r.id === id) || { name: id || "其他" }).name;
}

/** 解析各種 YouTube 網址，回傳 { id, start }，無法解析回傳 null */
export function parseYouTube(input) {
  const s = String(input || "").trim();
  if (!s) return null;
  if (/^[\w-]{11}$/.test(s)) return { id: s, start: 0 };
  let url;
  try { url = new URL(s.startsWith("http") ? s : "https://" + s); } catch { return null; }
  const host = url.hostname.replace(/^www\.|^m\./, "");
  let id = null;
  if (host === "youtu.be") id = url.pathname.slice(1).split("/")[0];
  else if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
    if (url.searchParams.get("v")) id = url.searchParams.get("v");
    else {
      const m = url.pathname.match(/\/(embed|shorts|live|v)\/([\w-]{11})/);
      if (m) id = m[2];
    }
  }
  if (!id || !/^[\w-]{11}$/.test(id)) return null;
  const t = url.searchParams.get("t") || url.searchParams.get("start") || "";
  return { id, start: parseTime(t) };
}

/** "1h2m3s" / "1:02:03" / "93" → 秒數 */
export function parseTime(t) {
  const s = String(t || "").trim();
  if (!s) return 0;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  if (s.includes(":")) return s.split(":").reduce((acc, x) => acc * 60 + (parseInt(x, 10) || 0), 0);
  const m = s.match(/(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?/);
  if (!m) return 0;
  return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
}

export function fmtTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0"), ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** 構造清單文字 → HTML（標題、箭頭分支、★ 非評分項目） */
const HEADING_RE = /^((superficial|intermediate|deep|minor deep|anterior|posterior|lateral|medial|masseteric|superior|anterior prevertebral)\s+)?(muscles?|nerves?|artery|arteries|veins?|vessels?|ligaments?( & sheath)?|glands?|layer|membranes|structure)(\s+(i|ii|iii|of .+))?$/i;
export function structuresToHtml(text) {
  const lines = String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return `<p class="muted">（尚未建立構造清單）</p>`;
  return `<ul class="structures">` + lines.map((raw) => {
    let l = raw, cls = "item";
    const star = /★/.test(l);
    l = l.replace(/★/g, "").trim();
    const isHeading = HEADING_RE.test(l) || /:$|：$/.test(l) || /^\(\d\)\s+The /.test(l) ||
      /^(Male|Female|Branch|Branches|Blood supply|Cranial|Facial bone|Foramina|Suture|Junctions|Layer \d|Urogenital|Anal|Pelvic cavity|Contents|Interior|Cartilages|Auditory|Eyeball|Lumbar plexus|Venous sinus|Projection|Lobe of|Sulcus of|Ventricles|Porta triad|Peritoneal|Liver lobes|Segmental|Artery of)/i.test(l) ||
      /(joint|joint \(模型\))$/i.test(l);
    if (isHeading) cls = "heading";
    const depth = (l.match(/^(→\s*)+/) || [""])[0].replace(/\s/g, "").length;
    if (depth) { cls = "item sub"; l = l.replace(/^(→\s*)+/, ""); }
    const zh = cls === "heading" ? "" : zhOf(l);
    return `<li class="${cls}" style="--d:${depth}">${depth ? '<span class="arrow">↳</span>' : ""}${esc(l)}${zh ? ` <span class="zh">${esc(zh)}</span>` : ""}${star ? ' <span class="star" title="非評分項目，有作出會列入考試範圍">★</span>' : ""}</li>`;
  }).join("") + `</ul>`;
}

export function alertBox(msg, type = "info") {
  let box = document.getElementById("toast");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast";
    document.body.appendChild(box);
  }
  box.className = "toast " + type;
  box.textContent = msg;
  box.classList.add("show");
  clearTimeout(box._t);
  box._t = setTimeout(() => box.classList.remove("show"), 3500);
}
