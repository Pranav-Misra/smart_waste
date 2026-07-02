"""
Convert waste_model.h5 -> TF.js format using the Python API directly.
This avoids the CLI converter (which needs tf_keras) by using
tensorflowjs.converters Python functions directly.
"""
import os, sys, json, types

# ── Auto-mock any missing optional module so tensorflowjs imports cleanly ──────
import importlib, importlib.abc, importlib.machinery

# Modules that are optional in tensorflowjs but not installed here
_OPTIONAL_MOCKS = {
    'tensorflow_decision_forests', 'tensorflow_hub',
    'tf_keras', 'jax', 'jaxlib',
}

class _AutoMocker(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    """Auto-creates a stub module for any package in _OPTIONAL_MOCKS."""
    def find_spec(self, fullname, path, target=None):
        root = fullname.split('.')[0]
        if root in _OPTIONAL_MOCKS and fullname not in sys.modules:
            spec = importlib.machinery.ModuleSpec(fullname, self)
            return spec
        return None
    def create_module(self, spec):
        return None
    def exec_module(self, module):
        # Mark as a package so sub-imports like jax.experimental work
        module.__path__ = []
        module.__package__ = module.__name__
        module.__dict__.update({
            'resolve': lambda x: x,
            '__version__': '0.0.0',
        })

sys.meta_path.insert(0, _AutoMocker())
# ───────────────────────────────────────────────────────────────────────────────




H5_PATH  = os.path.join(os.path.dirname(__file__), 'waste_model.h5')
OUT_DIR  = os.path.join(os.path.dirname(__file__), 'frontend', 'public', 'waste_model')
SAVE_DIR = os.path.join(os.path.dirname(__file__), '_saved_model_tmp')

os.makedirs(OUT_DIR,  exist_ok=True)
os.makedirs(SAVE_DIR, exist_ok=True)

print("-> Loading model from", H5_PATH)
import tensorflow as tf
model = tf.keras.models.load_model(H5_PATH)
print("   Classes:", model.output_shape)

# Step 1: Export as TF SavedModel (no tf_keras needed)
print("-> Saving as TF SavedModel to", SAVE_DIR)
tf.saved_model.save(model, SAVE_DIR)
print("   Done.")

# Step 2: Convert SavedModel -> TF.js using Python API
print("-> Converting to TF.js layers model ...")
import tensorflowjs as tfjs
tfjs.converters.convert_tf_saved_model(
    SAVE_DIR,
    OUT_DIR,
    signature_def='serving_default',
    saved_model_tags='serve',
)
print("   Done. Output ->", OUT_DIR)

# Step 3: Write labels.json next to the model
# Detect class order from training directory names (sorted)
DATASET_ROOTS = [
    r'C:\Users\prana\Downloads\TrashType_Image_Dataset',
    r'C:\Users\prana\Downloads\Waste Classification Dataset\DATASET\TRAIN',
]
classes = set()
for root in DATASET_ROOTS:
    if os.path.isdir(root):
        for d in os.listdir(root):
            if os.path.isdir(os.path.join(root, d)):
                classes.add(d)

if not classes:
    # Fallback known classes from training script
    classes = {'Cardboard','Glass','Metal','Organic','Other Trash','Paper','Plastic'}

classes_sorted = sorted(classes)
labels_path = os.path.join(OUT_DIR, 'labels.json')
with open(labels_path, 'w') as f:
    json.dump(classes_sorted, f, indent=2)
print(f"-> Wrote {len(classes_sorted)} labels to {labels_path}")
print("   Labels:", classes_sorted)
print("\nAll done! TF.js model ready at:", OUT_DIR)
