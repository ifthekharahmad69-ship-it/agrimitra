import io
import logging
from pathlib import Path

import torch
from PIL import Image, UnidentifiedImageError
from torchvision import transforms

from app.ml.class_names import CLASS_NAMES
from app.ml.model import build_model

logger = logging.getLogger("agrimitra.model")

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


class ModelNotLoadedError(RuntimeError):
    pass


class InvalidImageError(ValueError):
    pass


class ModelService:
    """Loads the trained checkpoint once and serves predictions."""

    def __init__(self, checkpoint_path: str, confidence_threshold: float):
        self.checkpoint_path = Path(checkpoint_path)
        self.confidence_threshold = confidence_threshold
        self.class_names = list(CLASS_NAMES)
        self.model: torch.nn.Module | None = None
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.transform = transforms.Compose(
            [
                transforms.Resize((224, 224)),
                transforms.ToTensor(),
                transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
            ]
        )

    @property
    def is_loaded(self) -> bool:
        return self.model is not None

    def load(self) -> None:
        if not self.checkpoint_path.is_file():
            raise FileNotFoundError(
                f"Model checkpoint not found at '{self.checkpoint_path}'. "
                "Place your trained EfficientNet-B0 file there or set MODEL_CHECKPOINT_PATH."
            )
        checkpoint = torch.load(self.checkpoint_path, map_location=self.device, weights_only=False)

        if isinstance(checkpoint, torch.nn.Module):
            model = checkpoint
        else:
            state = checkpoint
            if isinstance(checkpoint, dict):
                names = checkpoint.get("class_names") or checkpoint.get("classes")
                if names:
                    self.class_names = list(names)
                for key in ("model_state_dict", "state_dict", "model"):
                    if key in checkpoint:
                        state = checkpoint[key]
                        break
            if len(self.class_names) != 10:
                raise ValueError(f"Expected 10 classes, got {len(self.class_names)}")
            model = build_model(len(self.class_names))
            state = {k.removeprefix("module."): v for k, v in state.items()}
            model.load_state_dict(state)

        self.model = model.to(self.device).eval()
        logger.info("Model loaded from %s on %s", self.checkpoint_path, self.device)

    def preprocess(self, image_bytes: bytes) -> torch.Tensor:
        try:
            image = Image.open(io.BytesIO(image_bytes))
            image.load()
        except (UnidentifiedImageError, OSError) as exc:
            raise InvalidImageError("File is not a readable image.") from exc
        image = image.convert("RGB")
        return self.transform(image).unsqueeze(0).to(self.device)

    @torch.inference_mode()
    def predict(self, image_bytes: bytes) -> dict:
        if self.model is None:
            raise ModelNotLoadedError("Model is not loaded.")
        tensor = self.preprocess(image_bytes)
        probs = torch.softmax(self.model(tensor), dim=1)[0]
        top_probs, top_idx = torch.topk(probs, k=3)
        top = [
            {"disease": self.class_names[i], "confidence": round(p, 4)}
            for p, i in zip(top_probs.tolist(), top_idx.tolist())
        ]
        best = top[0]
        return {
            "predicted_disease": best["disease"],
            "confidence": best["confidence"],
            "top_predictions": top,
            "requires_expert_confirmation": best["confidence"] < self.confidence_threshold,
        }
