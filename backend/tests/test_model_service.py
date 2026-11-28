from app.ml.class_names import CLASS_NAMES, disease_label
from app.services.model_service import ModelService, ModelNotLoadedError


def test_class_names_count():
    assert len(CLASS_NAMES) == 10
    assert "blast" in CLASS_NAMES
    assert "bacterial_leaf_blight" in CLASS_NAMES
    assert "brown_spot" in CLASS_NAMES
    assert "normal" in CLASS_NAMES


def test_disease_label_formatting():
    assert disease_label("blast") == "Blast"
    assert disease_label("bacterial_leaf_blight") == "Bacterial leaf blight"
    assert disease_label("normal") == "Healthy leaf (no disease detected)"


def test_unloaded_model_raises_model_not_loaded_error():
    service = ModelService("dummy_path.pth", 0.70)
    try:
        service.predict(b"not an image binary")
        assert False, "Should have raised ModelNotLoadedError"
    except ModelNotLoadedError:
        pass


def test_model_service_attributes():
    service = ModelService("ml_models/efficientnet_b0_rice.pth", 0.70)
    assert service.confidence_threshold == 0.70
    assert service.is_loaded is False
