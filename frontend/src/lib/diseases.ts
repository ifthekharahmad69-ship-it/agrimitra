export const DISEASE_LABELS: Record<string, string> = {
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

export function diseaseLabel(name: string): string {
  return DISEASE_LABELS[name] ?? name.replace(/_/g, " ");
}

export const percent = (c: number) => `${(c * 100).toFixed(1)}%`;
