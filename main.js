// 렌더링 + 시그니처 인터랙션. 데이터는 projects.js의 SITE, PROJECTS.
// 새 함수는 "--- boot ---" 줄 위에 추가한다.
const CATEGORY_LABEL = { web: "웹 인터랙티브", exhibition: "전시·설치", game: "게임·3D" };

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function splitFeatured(list) {
  return { featured: list.filter(p => p.featured), rest: list.filter(p => !p.featured) };
}

function filterByCategory(list, cat) {
  return cat === "all" ? list : list.filter(p => p.category === cat);
}

function neighbors(list, id) {
  const i = list.findIndex(p => p.id === id);
  if (i < 0) return null;
  return { prev: list[(i - 1 + list.length) % list.length], next: list[(i + 1) % list.length] };
}

function wipePercent(x, left, width) {
  return Math.min(100, Math.max(0, ((x - left) / width) * 100));
}

// --- boot ---
if (typeof document !== "undefined") {
  const page = document.body.dataset.page;
  ({ index: () => renderIndex(), project: () => renderProject(), pdf: () => renderPdf() })[page]();
}

if (typeof module !== "undefined") module.exports = { esc, splitFeatured, filterByCategory, neighbors, wipePercent };
