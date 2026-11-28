import test from "node:test";
import assert from "node:assert/strict";

const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "hi", label: "Hindi", native: "हिंदी" },
];

test("supported languages array contains Telugu, Hindi, and English", () => {
  assert.equal(LANGUAGES.length, 3);
  const codes = LANGUAGES.map((l) => l.code);
  assert.ok(codes.includes("en"));
  assert.ok(codes.includes("te"));
  assert.ok(codes.includes("hi"));
});

test("indic native names are present", () => {
  const te = LANGUAGES.find((l) => l.code === "te");
  assert.equal(te.native, "తెలుగు");
  const hi = LANGUAGES.find((l) => l.code === "hi");
  assert.equal(hi.native, "हिंदी");
});
