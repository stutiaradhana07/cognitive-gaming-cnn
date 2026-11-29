from pathlib import Path
from functools import lru_cache
import json

ROOT = Path(__file__).resolve().parent / "cnn"
IMAGE_SIZE = 96
CONFIDENCE_THRESHOLD = 0.7
MODEL_NAME = "mobilenetv2_object_v1"

@lru_cache(maxsize=1)
def load():
    import tensorflow as tf

    model_path = ROOT / "object_model.keras"
    labels_path = ROOT / "labels.json"
    if not model_path.is_file() or not labels_path.is_file():
        raise FileNotFoundError(
            "CNN model artifacts are missing. Run cnn/train.py to create "
            "object_model.keras and labels.json."
        )

    model = tf.keras.models.load_model(model_path, compile=False)
    labels = json.loads(labels_path.read_text(encoding="utf-8"))
    if not isinstance(labels, list) or not labels or not all(
        isinstance(label, str) for label in labels
    ):
        raise ValueError(f"Invalid class labels in {labels_path}")

    return model, labels


def predict_object(image_path: str) -> dict[str, str | float]:
    import tensorflow as tf
    import numpy as np

    model, labels = load()
    img = tf.keras.utils.load_img(
        image_path,
        target_size=(IMAGE_SIZE, IMAGE_SIZE),
        color_mode="rgb",
    )
    image = np.asarray(img, dtype=np.float32)
    image = tf.keras.applications.mobilenet_v2.preprocess_input(image)
    probabilities = model(np.expand_dims(image, 0), training=False).numpy()[0]
    if len(probabilities) != len(labels):
        raise ValueError(
            f"Model returned {len(probabilities)} classes, but labels.json "
            f"contains {len(labels)} labels."
        )

    index = int(np.argmax(probabilities))
    confidence = float(probabilities[index])

    return {
        "predicted_label": (
            labels[index] if confidence >= CONFIDENCE_THRESHOLD else "uncertain"
        ),
        "confidence": confidence,
        "model_name": MODEL_NAME,
    }