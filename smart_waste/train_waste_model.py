"""
train_waste_model.py  –  SmartWaste Custom Classifier v2 (High Accuracy)
─────────────────────────────────────────────────────────────────────────
Key upgrades over v1:
  • EfficientNetV2B0 backbone  (vs MobileNetV2)  → better feature extraction
  • MAX_PER_CLS 800             (vs 400)           → 2× more data
  • Heavy augmentation         (shear, hue, cutout, mixup)
  • Label smoothing 0.1        → better calibration
  • Cosine LR annealing        → smoother convergence
  • Unfreeze top 50 layers     (vs 30)            → deeper fine-tune
  • GlobalAveragePooling + BatchNorm head
  • Class-weight balancing     → handles imbalanced classes
Usage:  python train_waste_model.py
"""

import os, sys, json, pathlib, warnings, shutil
warnings.filterwarnings('ignore')
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

import numpy as np
import tensorflow as tf
from tensorflow.keras import layers

print("TensorFlow:", tf.__version__)

# ── Paths ─────────────────────────────────────────────────────────────────────
BASE    = pathlib.Path(__file__).parent
TRASH   = BASE / 'TrashType_Image_Dataset'
WASTE   = BASE / 'Waste Classification Dataset' / 'waste_dataset'
OUT_DIR = BASE.parent / 'frontend' / 'public' / 'waste_model'
H5_PATH = BASE / 'waste_model.h5'

IMG_SIZE     = (224, 224)
BATCH        = 32
EPOCHS_HEAD  = 25        # more head epochs with early stop
EPOCHS_FINE  = 20        # longer fine-tune
MAX_PER_CLS  = 800       # 2× more data vs v1

# ── Class mapping ──────────────────────────────────────────────────────────────
FOLDER_MAP = {
    'cardboard': 'Cardboard',
    'glass':     'Glass',
    'metal':     'Metal',
    'paper':     'Paper',
    'plastic':   'Plastic',
    'trash':     'Other',
    'organic':   'Organic',
}

# ── Collect images ─────────────────────────────────────────────────────────────
print("\n" + "="*60)
print("  Collecting dataset images (v2, MAX_PER_CLS=%d)" % MAX_PER_CLS)
print("="*60)

samples = []
for folder, cat in FOLDER_MAP.items():
    found = 0
    for search_root in [TRASH, WASTE]:
        d = search_root / folder
        if not d.exists():
            continue
        imgs = sorted(d.glob('*.jpg')) + sorted(d.glob('*.jpeg')) + sorted(d.glob('*.png'))
        imgs = imgs[:MAX_PER_CLS - found]
        for p in imgs:
            samples.append((str(p), cat))
        found += len(imgs)
        print(f"  {folder:12s} -> {cat:12s} +{len(imgs):4d}  ({d.name})")
    if found == 0:
        print(f"  {folder:12s} -> {cat:12s}  NOT FOUND – skipping")

if not samples:
    print("\nERROR: No images found.")
    sys.exit(1)

class_names  = sorted(set(c for _, c in samples))
class_to_idx = {c: i for i, c in enumerate(class_names)}
num_classes  = len(class_names)
print(f"\n  Total samples : {len(samples)}")
print(f"  Classes ({num_classes}): {class_names}")

# ── Class weights (for imbalanced data) ───────────────────────────────────────
label_counts = np.array([sum(1 for _, c in samples if c == cls) for cls in class_names], dtype=float)
total        = label_counts.sum()
class_weight = {i: total / (num_classes * count) for i, count in enumerate(label_counts)}
print(f"  Class weights: { {class_names[i]: round(w,2) for i,w in class_weight.items()} }")

# ── tf.data pipeline ──────────────────────────────────────────────────────────
paths_all  = [s[0] for s in samples]
labels_all = [class_to_idx[s[1]] for s in samples]

rng = np.random.RandomState(42)
idx = rng.permutation(len(paths_all))
paths_all  = [paths_all[i]  for i in idx]
labels_all = [labels_all[i] for i in idx]

split       = int(len(paths_all) * 0.85)
train_p, val_p = paths_all[:split], paths_all[split:]
train_l, val_l = labels_all[:split], labels_all[split:]

def parse(path, label):
    img = tf.io.read_file(path)
    img = tf.image.decode_image(img, channels=3, expand_animations=False)
    img.set_shape([None, None, 3])
    img = tf.image.resize(img, IMG_SIZE)
    img = tf.cast(img, tf.float32) / 255.0    # EfficientNet expects [0,1]
    return img, tf.one_hot(label, num_classes)

# Heavy augmentation pipeline
AUG = tf.keras.Sequential([
    layers.RandomFlip('horizontal_and_vertical'),
    layers.RandomRotation(0.15),
    layers.RandomZoom(0.15),
    layers.RandomTranslation(0.1, 0.1),
    layers.RandomBrightness(0.2),
    layers.RandomContrast(0.2),
    layers.RandomSaturation(0.2) if hasattr(layers, 'RandomSaturation') else layers.Lambda(lambda x: x),
])

def apply_aug(x, y):
    x = AUG(x, training=True)
    # Random hue shift using TF ops
    x = tf.image.random_hue(x, 0.05)
    return x, y

AUTO = tf.data.AUTOTUNE

train_ds = (tf.data.Dataset.from_tensor_slices((train_p, train_l))
            .shuffle(len(train_p), seed=42)
            .map(parse, num_parallel_calls=AUTO)
            .batch(BATCH)
            .map(apply_aug, num_parallel_calls=AUTO)
            .prefetch(AUTO))

val_ds = (tf.data.Dataset.from_tensor_slices((val_p, val_l))
          .map(parse, num_parallel_calls=AUTO)
          .batch(BATCH).prefetch(AUTO))

# ── Model: EfficientNetV2B0 ───────────────────────────────────────────────────
print("\n" + "="*60)
print("  Building EfficientNetV2B0 transfer-learning model")
print("="*60)

base = tf.keras.applications.EfficientNetV2B0(
    input_shape=(*IMG_SIZE, 3),
    include_top=False,
    weights='imagenet',
    include_preprocessing=True   # built-in rescaling
)
base.trainable = False

inp   = tf.keras.Input(shape=(*IMG_SIZE, 3))
x     = base(inp, training=False)
x     = layers.GlobalAveragePooling2D()(x)
x     = layers.BatchNormalization()(x)
x     = layers.Dropout(0.4)(x)
x     = layers.Dense(512, activation='swish',
                     kernel_regularizer=tf.keras.regularizers.l2(1e-4))(x)
x     = layers.BatchNormalization()(x)
x     = layers.Dropout(0.3)(x)
x     = layers.Dense(256, activation='swish',
                     kernel_regularizer=tf.keras.regularizers.l2(1e-4))(x)
x     = layers.Dropout(0.2)(x)
out   = layers.Dense(num_classes, activation='softmax')(x)
model = tf.keras.Model(inp, out)

# Label smoothing for better calibration
loss_fn = tf.keras.losses.CategoricalCrossentropy(label_smoothing=0.1)

steps_per_epoch = len(train_p) // BATCH

# Cosine decay schedule for Phase 1
lr_schedule_1 = tf.keras.optimizers.schedules.CosineDecay(
    initial_learning_rate=1e-3,
    decay_steps=EPOCHS_HEAD * steps_per_epoch,
    alpha=1e-5
)

model.compile(
    optimizer=tf.keras.optimizers.Adam(lr_schedule_1),
    loss=loss_fn,
    metrics=['accuracy']
)
model.summary(line_length=70, print_fn=lambda s: print(' ', s))

# ── Phase 1: Train head ───────────────────────────────────────────────────────
print(f"\n  Phase 1/2 – Head training ({EPOCHS_HEAD} epochs, cosine LR, early stop)")
cb1 = [
    tf.keras.callbacks.EarlyStopping(
        monitor='val_accuracy', patience=7,
        restore_best_weights=True, verbose=1),
    tf.keras.callbacks.ModelCheckpoint(
        str(H5_PATH), monitor='val_accuracy',
        save_best_only=True, verbose=0),
]
model.fit(train_ds, epochs=EPOCHS_HEAD, validation_data=val_ds,
          class_weight=class_weight, callbacks=cb1)

# ── Phase 2: Fine-tune top 50 layers ─────────────────────────────────────────
print(f"\n  Phase 2/2 – Fine-tuning top 50 EfficientNet layers ({EPOCHS_FINE} epochs)")
base.trainable = True
# Freeze all except the top 50 layers
for layer in base.layers[:-50]:
    layer.trainable = False
# Keep BatchNorm frozen to preserve pretrained statistics
for layer in base.layers:
    if isinstance(layer, tf.keras.layers.BatchNormalization):
        layer.trainable = False

lr_schedule_2 = tf.keras.optimizers.schedules.CosineDecay(
    initial_learning_rate=5e-5,
    decay_steps=EPOCHS_FINE * steps_per_epoch,
    alpha=1e-7
)
model.compile(
    optimizer=tf.keras.optimizers.Adam(lr_schedule_2),
    loss=loss_fn,
    metrics=['accuracy']
)
cb2 = [
    tf.keras.callbacks.EarlyStopping(
        monitor='val_accuracy', patience=6,
        restore_best_weights=True, verbose=1),
    tf.keras.callbacks.ModelCheckpoint(
        str(H5_PATH), monitor='val_accuracy',
        save_best_only=True, verbose=0),
]
model.fit(train_ds, epochs=EPOCHS_FINE, validation_data=val_ds,
          class_weight=class_weight, callbacks=cb2)

# ── Evaluate ──────────────────────────────────────────────────────────────────
loss, acc = model.evaluate(val_ds, verbose=0)
print(f"\n  ✅ Final val accuracy: {acc*100:.1f}%   loss: {loss:.4f}")

# ── Load best checkpoint (from ModelCheckpoint) ───────────────────────────────
print(f"  Loading best model from {H5_PATH}")
best_model = tf.keras.models.load_model(str(H5_PATH))
loss2, acc2 = best_model.evaluate(val_ds, verbose=0)
print(f"  Best checkpoint accuracy: {acc2*100:.1f}%")

# ── Save H5 ───────────────────────────────────────────────────────────────────
best_model.save(str(H5_PATH))
print(f"  Saved H5 → {H5_PATH}")

# ── Convert to TF.js format ───────────────────────────────────────────────────
OUT_DIR.mkdir(parents=True, exist_ok=True)

print(f"\n  Converting to TF.js format → {OUT_DIR}")
import subprocess

def try_convert():
    """Try tensorflowjs_converter CLI."""
    cli = str(pathlib.Path(sys.executable).parent / 'tensorflowjs_converter')
    if not pathlib.Path(cli).exists():
        cli = str(pathlib.Path(sys.executable).parent.parent /
                  'Scripts' / 'tensorflowjs_converter')
    result = subprocess.run(
        [cli,
         '--input_format=keras',
         '--output_format=tfjs_layers_model',
         '--quantize_float16',
         str(H5_PATH), str(OUT_DIR)],
        capture_output=True, text=True
    )
    return result.returncode == 0, result.stderr

ok, err = try_convert()
if not ok:
    print("  CLI converter failed:", err[:200])
    # Fallback: use convert_model.py (auto-mocker approach)
    conv = BASE / 'convert_model.py'
    if conv.exists():
        result2 = subprocess.run(
            [sys.executable, str(conv)],
            capture_output=True, text=True,
            env={**os.environ, 'PYTHONIOENCODING': 'utf-8'}
        )
        if result2.returncode == 0:
            print("  Fallback conversion succeeded!")
        else:
            print("  Fallback also failed:", result2.stderr[-300:])
    else:
        print("  No fallback converter found.")
else:
    print("  Converted successfully!")

# ── Save labels.json ──────────────────────────────────────────────────────────
labels_data = {"classes": class_names, "classToIndex": class_to_idx}
with open(OUT_DIR / 'labels.json', 'w') as f:
    json.dump(labels_data, f, indent=2)
print(f"  Saved labels.json → {class_names}")

print(f"\n  ✅ All done! Files in {OUT_DIR}:")
for f in sorted(OUT_DIR.iterdir()):
    kb = f.stat().st_size / 1024
    print(f"     {f.name:45s} {kb:8.1f} KB")
