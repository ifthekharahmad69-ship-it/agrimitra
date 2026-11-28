# Alphabetical order, matching torchvision ImageFolder. If your checkpoint stores
# its own "class_names" list, model_service uses that instead.
CLASS_NAMES: list[str] = [
    "bacterial_leaf_blight",
    "bacterial_leaf_streak",
    "bacterial_panicle_blight",
    "blast",
    "brown_spot",
    "dead_heart",
    "downy_mildew",
    "hispa",
    "normal",
    "tungro",
]

DISEASE_LABELS: dict[str, str] = {
    "bacterial_leaf_blight": "Bacterial leaf blight",
    "bacterial_leaf_streak": "Bacterial leaf streak",
    "bacterial_panicle_blight": "Bacterial panicle blight",
    "blast": "Blast",
    "brown_spot": "Brown spot",
    "dead_heart": "Dead heart",
    "downy_mildew": "Downy mildew",
    "hispa": "Rice hispa",
    "normal": "Healthy leaf (no disease detected)",
    "tungro": "Tungro",
}


def disease_label(name: str) -> str:
    return DISEASE_LABELS.get(name, name.replace("_", " "))
