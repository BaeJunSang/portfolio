// 사용법: node test.js
const assert = require("assert");
const { validate } = require("./check.js");

const ok = {
  id: "x", cat: "디자인", big: "X", title: "t", year: 2025, kind: "게임", tagline: "t", overview: "o", problem: "p", process: "p", result: "r",
  client: "c", role: "r", period: "2025.01", team: "1인", tools: ["a"], numbers: [["1", "a"], ["2", "b"]],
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

console.log("test OK");
