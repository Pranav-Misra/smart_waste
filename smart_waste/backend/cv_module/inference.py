import cv2
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import load_model
import time
import os
from datetime import datetime
import config

def log_detection(waste_type, confidence):
    """Option to log detected waste to a file (Telemetry)"""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(config.LOGS_FILE, "a") as f:
        f.write(f"[{timestamp}] Detection: {waste_type} | Confidence: {confidence:.2f}%\n")

def generate_frames():
    print(f"Loading Model from {config.MODEL_SAVE_PATH}...")
    if not os.path.exists(config.MODEL_SAVE_PATH):
        print("ERROR: Model file not found! Please run train.py first to train and generate the .h5 model.")
        return
        
    model = load_model(config.MODEL_SAVE_PATH)
    
    # Initialize USB Camera capture via OpenCV. (0 is laptop default, 1 often connects to USB virtual webcams like DroidCam)
    print(f"Attempting to connect to camera {config.CAMERA_INDEX} (via USB)...")
    cap = cv2.VideoCapture(config.CAMERA_INDEX)
    
    if not cap.isOpened():
        print(f"Failed to open USB camera (port {config.CAMERA_INDEX}). Reverting to default webcam (port 0).")
        cap = cv2.VideoCapture(0)

    # Optimization: Reduce resolution for high framerate
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    prev_frame_time = 0

    print("Camera initialized. Press 'q' to quit.")
    
    while True:
        ret, frame = cap.read()
        if not ret:
            print("Failed to grab frame. Exiting...")
            break
            
        # Calculate OpenCV FPS
        new_frame_time = time.time()
        fps = 1 / (new_frame_time - prev_frame_time + 1e-6)
        prev_frame_time = new_frame_time
        
        # --- Preprocessing for prediction --- #
        # OpenCV captures in BGR, Keras MobileNet expects RGB
        img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Resize to dimensions defined in config (e.g. 224x224)
        img_resized = cv2.resize(img_rgb, (config.IMG_WIDTH, config.IMG_HEIGHT))
        
        # Scale to [0,1] normalization
        img_normalized = img_resized / 255.0
        
        # Expand dims for batch configuration -> Shape: (1, 224, 224, 3)
        img_array = np.expand_dims(img_normalized, axis=0)

        # --- Model Inference --- #
        predictions = model.predict(img_array, verbose=0) # verbose 0 minimizes I/O latency
        class_idx = np.argmax(predictions[0])
        confidence = predictions[0][class_idx]
        
        waste_type = config.CLASSES[class_idx]

        # Draw overlays on the frame
        if confidence > config.CONFIDENCE_THRESHOLD:
            # Draw Bounding Box (Approximate frame box since this is whole-image classification)
            h, w, c = frame.shape
            start_point = (int(w*0.1), int(h*0.1))
            end_point = (int(w*0.9), int(h*0.9))
            
            # Semantic Colors: Green for Organic, Blue for Recyclable
            color = (0, 255, 0)
            if waste_type == "organic": color = (0, 200, 0)
            elif waste_type == "recyclable": color = (255, 165, 0)
            
            # Thick boundary box
            cv2.rectangle(frame, start_point, end_point, color, 3)
            
            # Apply label
            label_text = f"{waste_type}: {confidence*100:.2f}%"
            cv2.putText(frame, label_text, (start_point[0], start_point[1] - 10), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.8, color, 2)
                        
            # Log successful confident telemetry
            log_detection(waste_type, confidence * 100)
        else:
             # Wait state if model doesn't exceed confident threshold
             cv2.putText(frame, "Analyzing...", (20, 100), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)

        # Draw FPS overlay telemetry
        cv2.putText(frame, f"FPS: {int(fps)}", (20, 50), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 0), 2)

        # Encode frame to JPEG for web streaming
        ret, buffer = cv2.imencode('.jpg', frame)
        if not ret:
            continue
            
        frame_bytes = buffer.tobytes()
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
        
    cap.release()
