"""Train and evaluate a five-class MobileNetV2 model on CIFAR-10."""

import argparse
import json
from pathlib import Path

import numpy as np


CLASS_IDS = (1, 2, 3, 5, 7)
CLASS_NAMES = ("automobile", "bird", "cat", "dog", "horse")
IMAGE_SIZE = 96
SEED = 42


def select_five_classes(images, labels):
    """Keep the selected CIFAR-10 classes and remap them to 0..4."""
    labels = labels.reshape(-1)
    class_lookup = {original: mapped for mapped, original in enumerate(CLASS_IDS)}
    keep = np.isin(labels, CLASS_IDS)
    selected_images = images[keep]
    selected_labels = np.array([class_lookup[int(label)] for label in labels[keep]])
    return selected_images, selected_labels


def split_training_data(images, labels, validation_per_class=1000):
    """Create balanced 20k training and 5k validation sets from CIFAR-10."""
    random = np.random.default_rng(SEED)
    train_indices = []
    validation_indices = []

    for label in range(len(CLASS_NAMES)):
        class_indices = np.flatnonzero(labels == label)
        if len(class_indices) < validation_per_class + 1:
            raise ValueError(
                f"Class {CLASS_NAMES[label]} has too few training images: "
                f"{len(class_indices)}"
            )
        class_indices = random.permutation(class_indices)
        validation_indices.extend(class_indices[:validation_per_class])
        train_indices.extend(class_indices[validation_per_class:])

    return (
        images[train_indices],
        labels[train_indices],
        images[validation_indices],
        labels[validation_indices],
    )


def make_dataset(images, labels, batch_size, training, tf):
    """Resize and normalize images lazily to avoid a large expanded copy."""
    dataset = tf.data.Dataset.from_tensor_slices((images, labels))
    if training:
        dataset = dataset.shuffle(
            len(images), seed=SEED, reshuffle_each_iteration=True
        )

    def prepare(image, label):
        image = tf.image.resize(tf.cast(image, tf.float32), (IMAGE_SIZE, IMAGE_SIZE))
        if training:
            image = tf.image.random_flip_left_right(image)
        image = tf.keras.applications.mobilenet_v2.preprocess_input(image)
        return image, label

    return (
        dataset.map(prepare, num_parallel_calls=tf.data.AUTOTUNE)
        .batch(batch_size)
        .prefetch(tf.data.AUTOTUNE)
    )


def build_model(tf):
    """Build the frozen ImageNet MobileNetV2 feature extractor and classifier."""
    base = tf.keras.applications.MobileNetV2(
        input_shape=(IMAGE_SIZE, IMAGE_SIZE, 3),
        include_top=False,
        weights="imagenet",
    )
    base.trainable = False

    inputs = tf.keras.Input(shape=(IMAGE_SIZE, IMAGE_SIZE, 3))
    features = base(inputs, training=False)
    features = tf.keras.layers.GlobalAveragePooling2D()(features)
    features = tf.keras.layers.Dropout(0.2)(features)
    outputs = tf.keras.layers.Dense(len(CLASS_NAMES), activation="softmax")(features)
    model = tf.keras.Model(inputs, outputs, name="mobilenetv2_object_v1")
    model.compile(
        optimizer=tf.keras.optimizers.Adam(),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def save_reports(output_dir, history, model, test_dataset, test_labels):
    import matplotlib

    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from sklearn.metrics import (
        ConfusionMatrixDisplay,
        classification_report,
        confusion_matrix,
    )

    output_dir.mkdir(parents=True, exist_ok=True)
    model.save(output_dir / "object_model.keras")
    (output_dir / "labels.json").write_text(
        json.dumps(list(CLASS_NAMES), indent=2) + "\n", encoding="utf-8"
    )

    test_metrics = model.evaluate(test_dataset, return_dict=True, verbose=1)
    probabilities = model.predict(test_dataset, verbose=1)
    predictions = np.argmax(probabilities, axis=1)
    report = classification_report(
        test_labels,
        predictions,
        labels=list(range(len(CLASS_NAMES))),
        target_names=CLASS_NAMES,
        output_dict=True,
        zero_division=0,
    )
    confusion = confusion_matrix(
        test_labels, predictions, labels=list(range(len(CLASS_NAMES)))
    )

    results = {
        "model_name": "mobilenetv2_object_v1",
        "dataset": "CIFAR-10 selected classes",
        "class_names": list(CLASS_NAMES),
        "image_size": IMAGE_SIZE,
        "test_metrics": {key: float(value) for key, value in test_metrics.items()},
        "classification_report": report,
        "confusion_matrix": confusion.tolist(),
    }
    (output_dir / "evaluation.json").write_text(
        json.dumps(results, indent=2) + "\n", encoding="utf-8"
    )

    figure, axes = plt.subplots(1, 2, figsize=(11, 4))
    axes[0].plot(history.history["accuracy"], label="training")
    axes[0].plot(history.history["val_accuracy"], label="validation")
    axes[0].set_title("Accuracy")
    axes[0].set_xlabel("Epoch")
    axes[0].legend()
    axes[1].plot(history.history["loss"], label="training")
    axes[1].plot(history.history["val_loss"], label="validation")
    axes[1].set_title("Loss")
    axes[1].set_xlabel("Epoch")
    axes[1].legend()
    figure.tight_layout()
    figure.savefig(output_dir / "training_curves.png", dpi=150)
    plt.close(figure)

    display = ConfusionMatrixDisplay(
        confusion_matrix=confusion, display_labels=CLASS_NAMES
    )
    figure, axis = plt.subplots(figsize=(7, 7))
    display.plot(ax=axis, colorbar=False, cmap="Blues", xticks_rotation=45)
    figure.tight_layout()
    figure.savefig(output_dir / "confusion_matrix.png", dpi=150)
    plt.close(figure)

    return results


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path(__file__).resolve().parent,
    )
    args = parser.parse_args()
    if args.epochs < 1:
        parser.error("--epochs must be at least 1")
    if args.batch_size < 1:
        parser.error("--batch-size must be at least 1")
    return args


def main():
    args = parse_args()
    import tensorflow as tf

    tf.keras.utils.set_random_seed(SEED)
    (train_images, train_labels), (test_images, test_labels) = (
        tf.keras.datasets.cifar10.load_data()
    )
    train_images, train_labels = select_five_classes(train_images, train_labels)
    test_images, test_labels = select_five_classes(test_images, test_labels)
    (
        train_images,
        train_labels,
        validation_images,
        validation_labels,
    ) = split_training_data(train_images, train_labels)

    train_dataset = make_dataset(
        train_images, train_labels, args.batch_size, training=True, tf=tf
    )
    validation_dataset = make_dataset(
        validation_images, validation_labels, args.batch_size, training=False, tf=tf
    )
    test_dataset = make_dataset(
        test_images, test_labels, args.batch_size, training=False, tf=tf
    )

    model = build_model(tf)
    history = model.fit(
        train_dataset,
        validation_data=validation_dataset,
        epochs=args.epochs,
    )
    results = save_reports(args.output_dir, history, model, test_dataset, test_labels)
    print(json.dumps(results["test_metrics"], indent=2))
    print(f"Saved model and evaluation artifacts to {args.output_dir.resolve()}")


if __name__ == "__main__":
    main()
