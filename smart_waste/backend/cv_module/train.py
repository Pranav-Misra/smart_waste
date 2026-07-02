import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, Dropout, GlobalAveragePooling2D, BatchNormalization
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau
import os
import config

def build_model():
    """
    Builds the MobileNetV2 architecture for Transfer Learning.
    Two-phase approach: freeze base first, then fine-tune top layers.
    """
    base_model = MobileNetV2(
        weights='imagenet', 
        include_top=False, 
        input_shape=(config.IMG_HEIGHT, config.IMG_WIDTH, 3)
    )
    
    # Freeze all base layers initially
    for layer in base_model.layers:
        layer.trainable = False

    # Custom classification head with BatchNorm for stability
    x = base_model.output
    x = GlobalAveragePooling2D()(x)
    x = Dense(256, activation='relu')(x)
    x = BatchNormalization()(x)
    x = Dropout(0.4)(x)
    x = Dense(128, activation='relu')(x)
    x = Dropout(0.3)(x)
    predictions = Dense(config.NUM_CLASSES, activation='softmax')(x)

    model = Model(inputs=base_model.input, outputs=predictions)
    
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-3),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    return model, base_model

def setup_data_generators():
    """
    Sets up the data preprocessing pipeline with strong augmentation.
    """
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=40,
        width_shift_range=0.25,
        height_shift_range=0.25,
        shear_range=0.2,
        zoom_range=0.3,
        horizontal_flip=True,
        brightness_range=[0.7, 1.3],
        fill_mode='nearest',
        validation_split=0.2
    )

    train_gen = train_datagen.flow_from_directory(
        config.DATASET_PATH,
        target_size=(config.IMG_HEIGHT, config.IMG_WIDTH),
        batch_size=config.BATCH_SIZE,
        class_mode='categorical',
        subset='training',
        shuffle=True
    )

    val_gen = train_datagen.flow_from_directory(
        config.DATASET_PATH,
        target_size=(config.IMG_HEIGHT, config.IMG_WIDTH),
        batch_size=config.BATCH_SIZE,
        class_mode='categorical',
        subset='validation',
        shuffle=False
    )
    
    return train_gen, val_gen

def train():
    """ Two-phase training for maximum accuracy. """
    print("=" * 60)
    print("  SMART WASTE MODEL TRAINING")
    print(f"  Dataset: {config.DATASET_PATH}")
    print(f"  Classes: {config.CLASSES}")
    print("=" * 60)
    
    model, base_model = build_model()
    train_generator, val_generator = setup_data_generators()

    print(f"\nClass indices mapping: {train_generator.class_indices}")
    print(f"Training samples: {train_generator.samples}")
    print(f"Validation samples: {val_generator.samples}")

    # Callbacks
    checkpoint = ModelCheckpoint(
        config.MODEL_SAVE_PATH, 
        monitor='val_accuracy', 
        save_best_only=True, 
        verbose=1,
        mode='max'
    )
    early_stop = EarlyStopping(
        monitor='val_loss', 
        patience=5, 
        restore_best_weights=True,
        verbose=1
    )
    reduce_lr = ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=2,
        min_lr=1e-7,
        verbose=1
    )

    # ====== PHASE 1: Train classification head only ======
    print("\n" + "=" * 60)
    print("  PHASE 1: Training classification head (base frozen)")
    print("=" * 60)
    
    model.fit(
        train_generator,
        epochs=5,
        validation_data=val_generator,
        callbacks=[checkpoint, early_stop, reduce_lr]
    )

    # ====== PHASE 2: Fine-tune top layers of base model ======
    print("\n" + "=" * 60)
    print("  PHASE 2: Fine-tuning top layers of MobileNetV2")
    print("=" * 60)
    
    # Unfreeze the last 30 layers for fine-tuning
    for layer in base_model.layers[-30:]:
        layer.trainable = True
    
    # Recompile with a lower learning rate for fine-tuning
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    model.fit(
        train_generator,
        epochs=config.EPOCHS,
        validation_data=val_generator,
        callbacks=[checkpoint, early_stop, reduce_lr]
    )

    print("\n" + "=" * 60)
    print("  TRAINING COMPLETE!")
    print(f"  Best model saved to: {config.MODEL_SAVE_PATH}")
    print("=" * 60)

if __name__ == "__main__":
    if not os.path.exists(config.DATASET_PATH):
        print(f"ERROR: Dataset not found at {config.DATASET_PATH}.")
        print("Please ensure the dataset folder exists with class subfolders.")
    else:
        train()
