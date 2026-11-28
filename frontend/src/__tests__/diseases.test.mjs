import test from "node:test";
import assert from "node:assert/strict";

// Match the logic in frontend/src/lib/diseases.ts
const CLASS_LABELS = {
  bacterial_leaf_blight: "Bacterial leaf blight",
  bacterial_leaf_streak: "Bacterial leaf streak",
  bacterial_panicle_blight: "Bacterial panicle blight",
  blast: "Blast",
  brown_spot: "Brown spot",
  dead_heart: "Dead heart",
  downy_mildew: "Downy mildew",
  hispa: "Rice hispa",
  normal: "Healthy leaf (no disease detected)",
  tungro: "Tungro",
};

function diseaseLabel(name) {
  return CLASS_LABELS[name] || name.replace(/_/g, " ");
}

function percent(n) {
  return `${Math.round(n * 100)}%`;
}

test("diseaseLabel maps known disease codes correctly", () => {
  assert.equal(diseaseLabel("blast"), "Blast");
  assert.equal(diseaseLabel("brown_spot"), "Brown spot");
  assert.equal(diseaseLabel("normal"), "Healthy leaf (no disease detected)");
  assert.equal(diseaseLabel("unknown_disease"), "unknown disease");
});

test("percent formats confidence scores accurately", () => {
  assert.equal(percent(0.942), "94%");
  assert.equal(percent(0.999), "100%");
  assert.equal(percent(0.0), "0%");
  assert.equal(percent(0.50), "50%");
});
