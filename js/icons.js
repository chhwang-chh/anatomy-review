// 部位代表圖示（線條 SVG，白色）
const S = (body) => `<svg viewBox="0 0 64 64" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const REGION_ICONS = {
  // 骨頭
  bone: `<svg viewBox="0 0 64 64" width="100%" height="100%" fill="currentColor" aria-hidden="true"><g transform="rotate(-45 32 32)"><rect x="16" y="27" width="32" height="10" rx="2"/><circle cx="15" cy="26" r="6"/><circle cx="15" cy="38" r="6"/><circle cx="49" cy="26" r="6"/><circle cx="49" cy="38" r="6"/></g></svg>`,
  // 背部（背肌與脊柱）
  back: S(`<circle cx="32" cy="8" r="6" fill="currentColor" stroke="none"/><path fill="currentColor" stroke="none" d="M27 13h10v3c8 1 16 3 19 8l3 10-6 2-3-5-2 24c0 3-2 5-5 5H21c-3 0-5-2-5-5l-2-24-3 5-6-2 3-10c3-5 11-7 19-8z"/><path stroke="rgba(0,0,0,.32)" stroke-width="2.4" d="M32 17v42M25 17c0 9 3 16 7 21 4-5 7-12 7-21M19 24l4 9-3 4M45 24l-4 9 3 4M18 40c4 7 9 12 14 14 5-2 10-7 14-14"/>`),
  // 上肢（屈肘手臂與肌肉）
  ul: S(`<path fill="currentColor" stroke="none" d="M6 53c-2-9 2-17 10-20 6-2 13-1 18 2l4-10c-3-1-5-4-4-8 1-5 6-8 11-8 6 0 10 4 10 10 0 3-1 6-3 8-2 9-6 17-11 22-4 4-9 5-16 6-6 0-12 0-16-1-2 0-3-1-3-2z"/><path stroke="rgba(0,0,0,.3)" stroke-width="2.4" d="M44 9v6M50 8v7M16 43c5-6 14-6 19-1M15 34c-1 5 0 10 3 14M44 22c-1 8-4 15-8 20M35 42c2 3 3 6 2 9"/>`),
  // 腳掌
  ll: S(`<path d="M24 4v18c0 5-3 9-3 14 0 5 3 9 3 14v4c-2 2-4 3-4 6h24c0-3-5-4-9-5-3-1-4-3-4-6V36c0-5 3-9 3-14V4"/><path d="M26 30c2 2 6 2 8 0"/>`),
  // 肺
  thorax: S(`<path d="M32 6v20"/><path d="M32 22c-3 0-5 2-6 4M32 22c3 0 5 2 6 4"/><path d="M26 18c-8 2-14 14-15 30-1 6 3 9 8 7l6-3c2-1 3-3 3-6V22"/><path d="M38 18c8 2 14 14 15 30 1 6-3 9-8 7l-6-3c-2-1-3-3-3-6V22"/>`),
  // 腹部（肝、胃、大小腸）
  abd: S(`<path fill="currentColor" stroke="none" d="M5 13c0-6 7-8 16-8h12c3 0 4 3 1 5-6 6-14 11-22 12-4 0-7-3-7-6z"/><path fill="currentColor" stroke="none" d="M40 3h5v5c5 1 10 4 11 9 1 6-4 10-11 10-6 0-11-3-12-6 0-2 2-3 4-2 3 2 6 2 8 1 2-2 1-5-2-6-3-1-4-4-3-7z"/><path stroke-width="6" d="M14 60V36c0-2 1-3 3-3h30c2 0 3 1 3 3v24"/><rect x="21" y="39" width="22" height="21" rx="6" fill="currentColor" stroke="none"/><path stroke="rgba(0,0,0,.3)" stroke-width="2.2" d="M24 45c3-2 5 2 8 0s5 2 8 0M24 51c3-2 5 2 8 0s5 2 8 0M24 56c3-2 5 2 8 0"/><path stroke="rgba(0,0,0,.3)" stroke-width="2.2" d="M20 9c-2 4-6 7-10 8"/>`),
  // 骨盆
  pelvis: S(`<path d="M32 10c-6 0-10 4-14 3-5-1-9 3-9 9 0 8 5 14 11 18 4 3 5 8 4 13"/><path d="M32 10c6 0 10 4 14 3 5-1 9 3 9 9 0 8-5 14-11 18-4 3-5 8-4 13"/><path d="M27 12v14c0 4 2 7 5 9 3-2 5-5 5-9V12"/><circle cx="22" cy="44" r="4"/><circle cx="42" cy="44" r="4"/><path d="M26 54c4 3 8 3 12 0"/>`),
  // 頭顱
  hn: S(`<path d="M32 6c-12 0-21 9-21 21 0 7 3 12 7 15v8c0 3 2 5 5 5h18c3 0 5-2 5-5v-8c4-3 7-8 7-15 0-12-9-21-21-21z"/><circle cx="24" cy="29" r="5"/><circle cx="40" cy="29" r="5"/><path d="M32 36l-3 6h6z"/><path d="M26 50v5M32 50v5M38 50v5"/>`),
  // 膝關節
  joint: S(`<path d="M24 4v18c0 4-4 6-4 10s4 6 8 6h8c4 0 8-2 8-6s-4-6-4-10V4"/><path d="M22 58V46c0-3 3-5 6-5h8c3 0 6 2 6 5v12"/><ellipse cx="32" cy="40" rx="5" ry="3" fill="currentColor" stroke="none" opacity=".5"/>`),
};
