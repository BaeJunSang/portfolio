// 사용법: node test.js
const assert = require("assert");
const { validate } = require("./check.js");

const ok = {
  id: "x", title: "t", year: 2025, category: "web", featured: true,
  summary: "s", role: "r", duration: "d", team: "1인", tools: ["a"],
  intent: "i", process: [{ text: "p" }], result: "r",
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

console.log("test OK");
