import os

# Base paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = r"c:\Users\Shreya Sagar\Desktop\smart_waste\Waste Classification Dataset\waste_dataset"
MODEL_SAVE_PATH = os.path.join(BASE_DIR, "smart_waste_model.h5")
LOGS_FILE = os.path.join(BASE_DIR, "detection_logs.txt")

# Model configuration
IMG_WIDTH = 224
IMG_HEIGHT = 224
BATCH_SIZE = 32
EPOCHS = 15

# Classes - updated for the new 2-class dataset
# The folder names inside the dataset directory
CLASSES = ["organic", "recyclable"]
NUM_CLASSES = len(CLASSES)

# Inference configuration
CONFIDENCE_THRESHOLD = 0.55

# Camera configuration
# 0 is usually integrated webcam, 1 is often external USB software like DroidCam
CAMERA_INDEX = 1 
