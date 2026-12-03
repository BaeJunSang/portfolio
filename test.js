// 사용법: node test.js
const assert = require("assert");
const { validate } = require("./check.js");
const { esc, splitFeatured, neighbors, wipePercent, cueNo, period, pairRows, crewCounts, wa } = require("./main.js");

// --- validate ---
const ok = {
  id: "x", title: "t", year: 2025, category: "web", featured: true,
  summary: "s", role: "r", duration: "d", team: "1인", tools: ["a"],
  intent: "i", process: [{ text: "p" }], result: "r",
  tagline: "t", overview: "o", problem: "p", approach: "a", client: "c", metrics: [["1", "a"], ["2", "b"]],
  images: { final: "f.png", sketch: "s.png" },
};
const three = [ok, { ...ok, id: "y" }, { ...ok, id: "z" }];
const yes = () => true;

assert.deepStrictEqual(validate(three, yes), []);
assert.ok(validate([...three, { ...ok, id: "w" }], yes).some(e => e.includes("featured")));
assert.ok(validate([ok, { ...ok }, { ...ok, id: "z" }], yes).some(e => e.includes("중복")));
assert.ok(validate(three, () => false).some(e => e.includes("파일 없음")));
assert.ok(validate([{ ...ok, images: { final: "f.png" } }, three[1], three[2]], yes).some(e => e.includes("sketch")));
assert.ok(validate([{ ...ok, title: "" }, three[1], three[2]], yes).some(e => e.includes("title")));
assert.ok(validate([{ ...ok, category: "etc" }, three[1], three[2]], yes).some(e => e.includes("category")));
assert.ok(validate([{ ...ok, tools: "a" }, three[1], three[2]], yes).some(e => e.includes("tools")));
assert.ok(validate([{ ...ok, process: "a" }, three[1], three[2]], yes).some(e => e.includes("process")));
assert.ok(validate([{ ...ok, year: "2025" }, three[1], three[2]], yes).some(e => e.includes("year")));
assert.ok(validate([{ ...ok, metrics: [["1", "a"]] }, three[1], three[2]], yes).some(e => e.includes("metrics")));
assert.ok(validate([{ ...ok, tagline: "" }, three[1], three[2]], yes).some(e => e.includes("tagline")));

// --- main.js helpers ---
const list = [
  { id: "a", featured: true, category: "web" },
  { id: "b", featured: false, category: "game" },
  { id: "c", featured: false, category: "web" },
];
assert.deepStrictEqual(splitFeatured(list).featured.map(p => p.id), ["a"]);
assert.deepStrictEqual(splitFeatured(list).rest.map(p => p.id), ["b", "c"]);
assert.strictEqual(neighbors(list, "a").prev.id, "c");
assert.strictEqual(neighbors(list, "a").next.id, "b");
assert.strictEqual(neighbors(list, "zzz"), null);
assert.strictEqual(wipePercent(150, 100, 200), 25);
assert.strictEqual(wipePercent(0, 100, 200), 0);
assert.strictEqual(wipePercent(999, 100, 200), 100);
assert.strictEqual(esc('<a href="x">'), "&lt;a href=&quot;x&quot;&gt;");
assert.strictEqual(esc(undefined), "");

assert.strictEqual(cueNo(0), "Q01");
assert.strictEqual(cueNo(11), "Q12");
assert.strictEqual(period("2025.09–2025.12 (기말 과제)"), "2025.09–2025.12");
assert.strictEqual(period("2026.03–2026.11 (졸업 전시 2026.11.26–29)"), "2026.03–2026.11");
assert.strictEqual(period("2026.04"), "2026.04");
assert.deepStrictEqual(crewCounts([{ team: "1인" }, { team: "1인 (의뢰)" }, { team: "15인 중 팀장" }, { team: "4인" }]), { solo: 2, lead: 1 });
assert.deepStrictEqual(pairRows(0), []);
assert.deepStrictEqual(pairRows(1), [[0]]);
assert.deepStrictEqual(pairRows(2), [[0, 1]]);
assert.deepStrictEqual(pairRows(3), [[0], [1, 2]]);
assert.deepStrictEqual(pairRows(5), [[0], [1, 2], [3, 4]]);

// 기획→완성 비교 이름표 뒤 조사
assert.deepStrictEqual(["기획", "블루프린트", "촬영 경로", "도면"].map(wa), ["과", "와", "와", "과"]);

console.log("test OK");
