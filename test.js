// 사용법: node test.js
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { validate, workPage } = require("./check.js");

const ok = {
  id: "x", cat: "디자인", big: "X", title: "t", year: 2025, kind: "게임", tagline: "t", overview: "o", problem: "p", process: "p", result: "r",
  client: "c", role: "r", period: "2025.01", team: "1인", tools: ["a"], numbers: [["1", "a"], ["2", "b"]],
  highlight: ["1 → 2", "설명"],
  hero: "h.webp", log: [["단계", "설명", "l.webp"], ["단계", "설명"]], shots: [["s.webp", "설명"]],
};
const yes = () => true;
const has = (list, word) => list.some(e => e.includes(word));

assert.deepStrictEqual(validate([ok, { ...ok, id: "y" }], yes), []);
assert.deepStrictEqual(validate([{ ...ok, shots: [] }], yes), []); // 기록 그림이 없는 작품도 된다
assert.ok(has(validate([ok, { ...ok }], yes), "중복"));
assert.ok(has(validate([ok], () => false), "파일 없음"));
assert.ok(has(validate([{ ...ok, tagline: "" }], yes), "tagline"));
assert.ok(has(validate([{ ...ok, big: undefined }], yes), "big"));
assert.ok(has(validate([{ ...ok, year: "2025" }], yes), "year"));
assert.ok(has(validate([{ ...ok, tools: "a" }], yes), "tools"));
assert.ok(has(validate([{ ...ok, numbers: [["1", "a"]] }], yes), "numbers"));
assert.ok(has(validate([{ ...ok, shots: ["s.webp"] }], yes), "shots"));
assert.ok(has(validate([{ ...ok, log: [["제목만"]] }], yes), "log"));
assert.ok(has(validate([{ ...ok, log: [] }], yes), "log"));
assert.deepStrictEqual(validate([{ ...ok, log: [["단계", "설명", "p.webp", "v.mp4"]] }], yes), []); // 영상 기록은 포스터 그림과 함께
assert.ok(has(validate([{ ...ok, log: [["단계", "설명", "", "v.mp4"]] }], yes), "log"));
assert.ok(has(validate([{ ...ok, link: "https://example.com" }], yes), "link"));
assert.ok(has(validate([{ ...ok, links: [["a"]] }], yes), "links"));
assert.ok(!has(validate([{ ...ok, links: [["a", "https://example.com"]] }], yes), "links"));
assert.ok(has(validate([{ ...ok, id: "Bad ID" }], yes), "id"));
assert.ok(has(validate([{ ...ok, evidence: [] }], yes), "evidence"));
assert.ok(has(validate([{ ...ok, featured: ["feature.webp", "결과"] }], file => file !== "feature.webp"), "feature.webp"));
assert.ok(has(validate([{ ...ok, demo: ["poster.webp", "demo.mp4", "영상"] }], file => file !== "demo.mp4"), "demo.mp4"));

const template = fs.readFileSync(path.join(__dirname, "work.html"), "utf8");
const page = workPage(template, { ...ok, title: '제목 & "별칭"' }, "https://example.com/portfolio/", "이름");
assert.ok(page.includes('<meta property="og:title" content="제목 &amp; &quot;별칭&quot; — 이름">'));
assert.ok(page.includes('<link rel="canonical" href="https://example.com/portfolio/works/x.html">'));
assert.ok(page.includes('<base href="../">'));
assert.ok(page.includes('data-work="x"'));
assert.ok(page.includes('assets/social/x.jpg'));
assert.ok(!page.includes('name="robots" content="noindex"'));

console.log("test OK");
