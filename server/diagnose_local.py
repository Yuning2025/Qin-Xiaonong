import argparse
import base64
import io
import json
import os
import sys
import tempfile
import zipfile

# Reduce thread contention on macOS and avoid libstdc++/OpenMP conflicts.
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
os.environ.setdefault("TF_NUM_INTRAOP_THREADS", "1")
os.environ.setdefault("TF_NUM_INTEROP_THREADS", "1")
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("MKL_NUM_THREADS", "1")
os.environ.setdefault("KMP_DUPLICATE_LIB_OK", "TRUE")

import numpy as np
from PIL import Image
import tensorflow as tf
try:
    import tf_keras as keras
except Exception:
    keras = None
from tensorflow.keras.applications.efficientnet import preprocess_input


def load_labels(path):
    if not path or not os.path.exists(path):
        return ["Apple_scab", "Black_rot", "Cedar_apple_rust", "healthy"]
    with open(path, "r", encoding="utf-8") as file:
        data = json.load(file)
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        keys = list(data.keys())
        if all(str(key).isdigit() for key in keys):
            return [data.get(str(i)) for i in range(len(keys))]
    return None


def read_base64(payload):
    if "," in payload:
        payload = payload.split(",", 1)[1]
    return base64.b64decode(payload)


def get_input_shape(model):
    shape = model.input_shape
    if isinstance(shape, list):
        shape = shape[0]
    if len(shape) != 4:
        raise ValueError("Unsupported model input shape.")
    return shape


def preprocess_image(image_bytes, input_shape):
    _, height, width, channels = input_shape
    channel_first = False
    if channels in (1, 3):
        target_height, target_width = height, width
    else:
        channel_first = True
        channels = height
        target_height, target_width = width, input_shape[3]

    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image.resize((target_width, target_height))
    array = np.array(image).astype("float32")
    array = preprocess_input(array)
    if channel_first:
        array = np.transpose(array, (2, 0, 1))
    array = np.expand_dims(array, axis=0)
    return array


def _strip_dtype_fields(node):
    if isinstance(node, dict):
        node.pop("dtype", None)
        node.pop("dtype_policy", None)
        for value in node.values():
            _strip_dtype_fields(value)
    elif isinstance(node, list):
        for item in node:
            _strip_dtype_fields(item)


def load_model_with_patch(model_path, loader):
    if not model_path.endswith(".keras"):
        return loader(model_path)
    with zipfile.ZipFile(model_path, "r") as source_zip:
        config_data = source_zip.read("config.json").decode("utf-8")
        if '"batch_shape"' not in config_data and '"dtype"' not in config_data:
            return loader(model_path)
        config_json = json.loads(config_data)
        _strip_dtype_fields(config_json)
        patched_config = json.dumps(config_json).replace(
            '"batch_shape"', '"batch_input_shape"'
        )
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".keras")
        temp_file.close()
        with zipfile.ZipFile(temp_file.name, "w") as target_zip:
            for info in source_zip.infolist():
                if info.filename == "config.json":
                    target_zip.writestr(info, patched_config)
                else:
                    target_zip.writestr(info, source_zip.read(info.filename))
    try:
        return loader(temp_file.name)
    finally:
        os.unlink(temp_file.name)


def load_weights_model(weights_path):
    temp_weights = None
    if weights_path.endswith(".keras"):
        with zipfile.ZipFile(weights_path, "r") as source_zip:
            weights_data = source_zip.read("model.weights.h5")
        temp_weights = tempfile.NamedTemporaryFile(delete=False, suffix=".h5")
        temp_weights.write(weights_data)
        temp_weights.close()
        weights_path = temp_weights.name
    try:
        base_model = tf.keras.applications.EfficientNetB0(
            input_shape=(224, 224, 3),
            include_top=False,
            weights="imagenet",
        )
        base_model.trainable = False
        model = tf.keras.Sequential(
            [
                base_model,
                tf.keras.layers.GlobalAveragePooling2D(),
                tf.keras.layers.BatchNormalization(),
                tf.keras.layers.Dropout(0.3),
                tf.keras.layers.Dense(256, activation="relu"),
                tf.keras.layers.Dense(4, activation="softmax"),
            ]
        )
        model.load_weights(weights_path, by_name=True, skip_mismatch=True)
        return model
    finally:
        if temp_weights is not None:
            os.unlink(temp_weights.name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", required=True)
    parser.add_argument("--weights")
    parser.add_argument("--labels")
    args = parser.parse_args()

    print(f"PYTHON={sys.executable}", file=sys.stderr)
    try:
        print(f"TF_VERSION={tf.__version__}", file=sys.stderr)
    except Exception as err:
        print(f"TF_VERSION_ERROR={err}", file=sys.stderr)
    try:
        import keras as keras_pkg
        print(f"KERAS_VERSION={keras_pkg.__version__}", file=sys.stderr)
        print(f"KERAS_PATH={keras_pkg.__file__}", file=sys.stderr)
    except Exception as err:
        print(f"KERAS_IMPORT_ERROR={err}", file=sys.stderr)
    if keras is not None:
        try:
            print(f"TF_KERAS_VERSION={keras.__version__}", file=sys.stderr)
            print(f"TF_KERAS_PATH={keras.__file__}", file=sys.stderr)
        except Exception as err:
            print(f"TF_KERAS_IMPORT_ERROR={err}", file=sys.stderr)

    payload = sys.stdin.read()
    if not payload:
        print("No input payload.", file=sys.stderr)
        sys.exit(1)

    data = json.loads(payload)
    image_base64 = data.get("image_base64")
    if not image_base64:
        print("Missing image_base64.", file=sys.stderr)
        sys.exit(1)

    labels = load_labels(args.labels)
    tf.config.threading.set_inter_op_parallelism_threads(1)
    tf.config.threading.set_intra_op_parallelism_threads(1)
    try:
        tf.config.set_visible_devices([], "GPU")
    except Exception:
        pass
    try:
        if args.model.endswith(".h5"):
            model = tf.keras.models.load_model(args.model, compile=False)
        elif args.weights:
            model = load_weights_model(args.weights)
        else:
            model = load_weights_model(args.model)
    except Exception as err:
        print(f"WEIGHTS_LOAD_ERROR={err}", file=sys.stderr)
        loader = keras.models.load_model if keras is not None else tf.keras.models.load_model
        model = load_model_with_patch(args.model, loader)
    input_shape = get_input_shape(model)
    image_bytes = read_base64(image_base64)
    input_tensor = preprocess_image(image_bytes, input_shape)
    logits = model.predict(input_tensor, verbose=0)
    if logits.ndim == 2:
        logits = logits[0]
    probs = tf.nn.softmax(logits).numpy()
    class_index = int(np.argmax(probs))
    confidence = float(probs[class_index])
    label = labels[class_index] if labels and class_index < len(labels) else f"类别 {class_index}"
    label_map = {
        "Apple_scab": "苹果黑星病",
        "Black_rot": "苹果黑腐病",
        "Cedar_apple_rust": "苹果锈病",
        "healthy": "健康",
    }
    label_cn = label_map.get(label, label)

    response = {
        "diseaseName": label_cn,
        "confidence": confidence,
        "symptoms": ["模型预测结果，仅供参考。"],
        "recommendations": ["请结合现场症状和农技指导进行确认。"],
        "prevention": ["注意田间管理，及时观察病害发展。"],
    }
    print(json.dumps(response, ensure_ascii=False))


if __name__ == "__main__":
    main()
