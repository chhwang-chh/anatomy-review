import {
  configured, showNotConfigured, requireLogin, watchCatalog, logout,
  REGIONS, regionName, parseYouTube, parseTime, fmtTime, esc, structuresToHtml,
  SITE_NAME, ORG_NAME,
} from "./common.js";
import { heroAskHtml, bindHeroAsk, initAssistant, runAsk, resultHtml, bindResult, AI_NOTE } from "./ai.js";
import { REGION_ICONS } from "./icons.js";

const $ = (s) => document.querySelector(s);
let UNITS = [];
let lastRenderKey = "";
let player = null;
let assistant = null;

// ---------- YouTube IFrame API ----------
const ytReady = new Promise((resolve) => {
  if (window.YT && window.YT.Player) resolve();
  else window.onYouTubeIframeAPIReady = () => resolve();
});

// ---------- 啟動 ----------
if (!configured) showNotConfigured();
else start();

function start() {
  $("#orgName").textContent = ORG_NAME;
  $("#siteName").textContent = SITE_NAME;
  document.title = `${SITE_NAME}｜${ORG_NAME}`;
  const session = requireLogin();
  if (!session) return;
  $("#userBtn").textContent = session.id + " ▾";
  bindChrome();
  assistant = initAssistant(() => UNITS);
  watchCatalog(
    (units) => { UNITS = units; renderSidebar(); route(true); },
    (err) => { if (!UNITS.length) $("#main").innerHTML = `<div class="card"><h2>無法讀取資料</h2><p>${esc(err.message)}</p></div>`; },
  );
  window.addEventListener("hashchange", () => route(false));
}

function bindChrome() {
  $("#userBtn").onclick = (e) => { e.stopPropagation(); $("#userDropdown").classList.toggle("hidden"); };
  document.addEventListener("click", () => $("#userDropdown").classList.add("hidden"));
  $("#logoutBtn").onclick = logout;
  $("#menuBtn").onclick = () => $("#sidebar").classList.toggle("open");
  $("#searchForm").onsubmit = (e) => {
    e.preventDefault();
    const q = $("#searchInput").value.trim();
    if (q) location.hash = `#/search?q=${encodeURIComponent(q)}`;
  };
}

// ---------- 路由 ----------
function parseHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs] = h.split("?");
  const parts = path.split("/").filter(Boolean);
  return { parts, params: new URLSearchParams(qs || "") };
}

function route(fromData) {
  const { parts, params } = parseHash();
  // 資料更新時，若目前單元內容沒變，就不重畫（避免影片中斷）
  const key = parts.join("/") + "|" + (parts[0] === "unit" ? JSON.stringify(UNITS.find((u) => u.id === parts[1]) || null) : JSON.stringify(UNITS.map((u) => [u.id, u.title, u.region, (u.videos || []).length])));
  if (fromData && key === lastRenderKey) return;
  const sameUnit = !fromData && parts[0] === "unit" && lastRenderKey.startsWith("unit/" + parts[1] + "|");
  lastRenderKey = key;
  $("#sidebar").classList.remove("open");
  highlightSidebar(parts);

  if (sameUnit && player) { // 同一單元內切換影片/時間，不重畫整頁
    selectVideo(UNITS.find((u) => u.id === parts[1]), +params.get("v") || 0, parseTime(params.get("t")));
    return;
  }
  destroyPlayer();
  if (parts[0] === "unit") return renderUnit(parts[1], +params.get("v") || 0, parseTime(params.get("t")));
  if (parts[0] === "region") return renderRegion(parts[1]);
  if (parts[0] === "search") return renderSearch(params.get("q") || "");
  return renderHome();
}

// ---------- 側邊欄 ----------
function renderSidebar() {
  const open = new Set(JSON.parse(sessionStorage.getItem("openRegions") || "[]"));
  $("#sidebar").innerHTML =
    `<a class="side-home" href="#/">首頁</a>` +
    REGIONS.map((r) => {
      const us = UNITS.filter((u) => u.region === r.id);
      if (!us.length) return "";
      return `<details class="side-group" data-region="${r.id}" ${open.has(r.id) ? "open" : ""}>
        <summary>${esc(r.name)}<span class="count">${us.length}</span></summary>
        ${us.map((u) => `<a href="#/unit/${u.id}" data-unit="${u.id}">${esc(u.title)}${(u.videos || []).length ? `<span class="dot" title="有影片"></span>` : ""}</a>`).join("")}
      </details>`;
    }).join("");
  $("#sidebar").querySelectorAll("details").forEach((d) =>
    d.addEventListener("toggle", () => {
      const s = new Set(JSON.parse(sessionStorage.getItem("openRegions") || "[]"));
      d.open ? s.add(d.dataset.region) : s.delete(d.dataset.region);
      sessionStorage.setItem("openRegions", JSON.stringify([...s]));
    }));
  highlightSidebar(parseHash().parts);
}

function highlightSidebar(parts) {
  document.querySelectorAll(".sidebar a").forEach((a) => a.classList.remove("active"));
  if (parts[0] === "unit") {
    const a = document.querySelector(`.sidebar a[data-unit="${CSS.escape(parts[1] || "")}"]`);
    if (a) { a.classList.add("active"); a.closest("details").open = true; }
  }
}

// ---------- 首頁 ----------
const REGION_EN = { bone: "Osteology", back: "Spinal Cord", ul: "Upper Limb", ll: "Lower Limb", thorax: "Thorax", abd: "Abdomen", pelvis: "Pelvis & Perineum", hn: "Head & Neck", joint: "Joints" };
const PLAY_ICON = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="2" y="5" width="15" height="14" rx="3"/><path d="M17 10l5-3v10l-5-3z"/></svg>`;
function regionTile(r) {
  const us = UNITS.filter((u) => u.region === r.id);
  const nv = us.reduce((n, u) => n + (u.videos || []).length, 0);
  return `<a class="tile region-${r.id}" href="#/region/${r.id}">
      <div class="tile-top">
        <div class="tile-brand">NYCU Anatomy</div>
        <div class="tile-icon">${REGION_ICONS[r.id] || ""}</div>
        <div class="tile-title">${esc(r.name)}</div>
        <div class="tile-sub">${esc(REGION_EN[r.id] || "")}</div>
      </div>
      <div class="tile-bottom">${PLAY_ICON}<span>${us.length} 單元・${nv} 部影片</span></div>
    </a>`;
}

function renderHome() {
  const regions = REGIONS.filter((r) => UNITS.some((u) => u.region === r.id));
  const schedule = UNITS;
  $("#main").innerHTML = `
    <section class="hero">
      <div class="hero-org">${esc(ORG_NAME)}</div>
      <h1>${esc(SITE_NAME)}</h1>
      <p class="hero-sub">第三次跑台考複習：輸入構造名稱，找影片段落、KEYPOINT 與易混構造</p>
      ${heroAskHtml()}
    </section>
    <h3 class="section-label">STUDY CONTENT・部位</h3>
    <div class="tiles">${regions.map(regionTile).join("")}</div>

    <details class="schedule-wrap" ${sessionStorage.getItem("scheduleOpen") === "1" ? "open" : ""}>
      <summary class="section-label">第三次跑台考範圍（${schedule.length} 個單元）<span class="toggle-hint"></span></summary>
    <div class="card no-pad">
      <table class="schedule">
        <thead><tr><th>單元</th><th>講義頁碼</th><th>影片</th></tr></thead>
        <tbody>${schedule.map((u) => `
          <tr onclick="location.hash='#/unit/${u.id}'">
            <td><a href="#/unit/${u.id}">${esc(u.title)}</a><span class="region-chip region-${u.region}">${esc(regionName(u.region))}</span></td>
            <td>${esc(u.page)}</td>
            <td>${(u.videos || []).length ? `<span class="badge ok">${u.videos.length}</span>` : `<span class="muted">—</span>`}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div>
    </details>`;
  const det = document.querySelector(".schedule-wrap");
  det.addEventListener("toggle", () => sessionStorage.setItem("scheduleOpen", det.open ? "1" : "0"));
  bindHeroAsk(() => UNITS);
}

// ---------- 部位頁 ----------
function renderRegion(rid) {
  const us = UNITS.filter((u) => u.region === rid);
  $("#main").innerHTML = `
    <div class="crumbs"><a href="#/">首頁</a> / ${esc(regionName(rid))}</div>
    <h1 class="page-title">${esc(regionName(rid))}</h1>
    <div class="unit-grid">
      ${us.map((u) => {
        const v = (u.videos || [])[0];
        const yt = v && parseYouTube(v.url);
        return `<a class="unit-card" href="#/unit/${u.id}">
          <div class="thumb region-${u.region}">${yt ? `<img loading="lazy" src="https://i.ytimg.com/vi/${yt.id}/mqdefault.jpg" alt="">` : `<span>尚無影片</span>`}</div>
          <div class="unit-card-body">
            <div class="unit-card-title">${esc(u.title)}</div>
            <div class="meta">${(u.videos || []).length} 部影片</div>
          </div>
        </a>`;
      }).join("")}
    </div>`;
}

// ---------- 單元頁 ----------
function renderUnit(id, vIndex, t) {
  const u = UNITS.find((x) => x.id === id);
  if (!u) { $("#main").innerHTML = `<div class="card"><h2>找不到此單元</h2><a href="#/">回首頁</a></div>`; return; }
  const vids = u.videos || [];
  $("#main").innerHTML = `
    <div class="crumbs"><a href="#/">首頁</a> / <a href="#/region/${u.region}">${esc(regionName(u.region))}</a> / ${esc(u.title)}</div>
    <h1 class="page-title">${esc(u.title)}</h1>
    <div class="chips">
      ${u.page ? `<span class="chip">講義 p.${esc(u.page)}</span>` : ""}
      ${u.dissector ? `<span class="chip">Grant's Dissector p.${esc(u.dissector)}</span>` : ""}
    </div>

    <div class="unit-layout">
      <section class="player-col">
        ${vids.length ? `
          <div class="player-wrap"><div id="player"></div></div>
          <div class="now-playing" id="nowPlaying"></div>` : `
          <div class="player-empty region-${u.region}"><div>本單元影片製作中，敬請期待</div></div>`}
      </section>
      <aside class="playlist card no-pad">
        <div class="playlist-head">影片 (${vids.length})</div>
        ${vids.length ? vids.map((v, i) => {
          const yt = parseYouTube(v.url);
          const watched = yt && localStorage.getItem("watched:" + yt.id);
          return `<a class="pl-item" data-i="${i}" href="#/unit/${u.id}?v=${i}">
            <div class="pl-thumb">${yt ? `<img loading="lazy" src="https://i.ytimg.com/vi/${yt.id}/mqdefault.jpg" alt="">` : ""}</div>
            <div class="pl-text"><div class="pl-title">${esc(v.title || "影片 " + (i + 1))}</div>
            <div class="meta">${watched ? "✓ 已觀看" : ""}</div></div></a>`;
        }).join("") : `<p class="muted pad">尚未上傳影片</p>`}
      </aside>
    </div>

    <div class="unit-lower">
      <section class="card">
        <h2>本單元構造清單</h2>
        <p class="muted small">★ 為非評分項目，各組依狀況作出，有作出會列入考試範圍。</p>
        ${structuresToHtml(u.structures)}
      </section>
      <section class="card ai-unit-card">
        <h2>AI 助教</h2>
        <p class="small muted">點左邊構造清單裡的任一構造，或在下面輸入名稱，就會列出影片段落、KEYPOINT 與易混構造比較。</p>
        <form class="as-input inline" id="unitAskForm"><input id="unitAskInput" placeholder="輸入本單元的構造名稱" autocomplete="off" /><button class="btn primary small">查詢</button></form>
        <p class="ai-disclaimer">KEYPOINT 與比較：${AI_NOTE}</p>
        <div id="unitAiOut" class="ai-card-inline"></div>
      </section>
    </div>`;
  if (vids.length) selectVideo(u, vIndex, t);
  $("#unitAskForm").onsubmit = (e) => { e.preventDefault(); unitAsk($("#unitAskInput").value.trim()); };
  document.querySelectorAll(".structures li.item").forEach((li) => {
    li.classList.add("askable");
    li.title = "點一下問 AI 助教";
    li.onclick = () => { const q = [...li.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim())?.textContent.trim(); if (q) { $("#unitAskInput").value = q; unitAsk(q); } };
  });
}

async function unitAsk(q) {
  if (!q) return;
  const out = $("#unitAiOut");
  out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  await runAsk(q, UNITS, (r, st) => {
    if (!out.isConnected) return;
    out.innerHTML = `<div class="ai-card-head">「${esc(q)}」</div>` + resultHtml(r, { pending: st.pending, compact: true });
    bindResult(out, r, { onPick: (x) => { $("#unitAskInput").value = x; unitAsk(x); } });
  });
}

async function selectVideo(u, i, t) {
  const vids = u.videos || [];
  if (!vids.length) return;
  i = Math.min(Math.max(0, i), vids.length - 1);
  const v = vids[i];
  const yt = parseYouTube(v.url);
  document.querySelectorAll(".pl-item").forEach((a) => a.classList.toggle("active", +a.dataset.i === i));
  const np = $("#nowPlaying");
  if (np) np.innerHTML = `<h2>${esc(v.title || "")}</h2>${v.note ? `<p>${esc(v.note)}</p>` : ""}${renderChapters(v, u, i)}`;
  if (!yt) { $("#player").outerHTML = `<div id="player" class="player-error">影片連結無法辨識，請通知老師。</div>`; return; }
  const start = t || yt.start || 0;
  await ytReady;
  if (player && player._vid === yt.id) { player.seekTo(start, true); player.playVideo(); return; }
  if (player && player.loadVideoById) {
    player.loadVideoById({ videoId: yt.id, startSeconds: start });
    player._vid = yt.id;
    return;
  }
  player = new YT.Player("player", {
    videoId: yt.id,
    playerVars: { start, rel: 0, modestbranding: 1, playsinline: 1, autoplay: t ? 1 : 0 },
    events: {
      onStateChange: (e) => {
        if (e.data === YT.PlayerState.PLAYING && player._vid) localStorage.setItem("watched:" + player._vid, "1");
      },
    },
  });
  player._vid = yt.id;
}

// 影片章節（老師在後台輸入「時間 標題」，每行一個）
function renderChapters(v, u, i) {
  const rows = String(v.chapters || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^(\d{1,2}(?::\d{1,2}){1,2})\s+(.+)$/);
    return m ? { t: parseTime(m[1]), label: m[2] } : null;
  }).filter(Boolean);
  if (!rows.length) return "";
  return `<div class="chapters"><div class="small muted">章節（點選跳到該時間）</div>${rows.map((r) =>
    `<a href="#/unit/${u.id}?v=${i}&t=${r.t}" class="chapter"><span class="ts">${fmtTime(r.t)}</span>${esc(r.label)}</a>`).join("")}</div>`;
}

function destroyPlayer() {
  if (player && player.destroy) { try { player.destroy(); } catch {} }
  player = null;
}

// ---------- 搜尋 ----------
async function renderSearch(q) {
  $("#searchInput").value = q;
  $("#main").innerHTML = `
    <div class="crumbs"><a href="#/">首頁</a> / 搜尋</div>
    <h1 class="page-title">「${esc(q)}」的搜尋結果</h1>
    <div class="card ai-card" id="searchOut"></div>`;
  const out = $("#searchOut");
  await runAsk(q, UNITS, (r, st) => {
    if (!out.isConnected) return;
    out.innerHTML = resultHtml(r, { pending: st.pending });
    bindResult(out, r, { inlinePlayer: true, onPick: (x) => { location.hash = `#/search?q=${encodeURIComponent(x)}`; } });
  });
}
