"""
SiteGuard AI - Custom PPE Model Training Script
-----------------------------------------------
Use this script to train a custom YOLO model on your Roboflow or Kaggle PPE dataset.

Dataset expected structure (YOLO format):
dataset/
  ├── data.yaml
  ├── train/
  │   ├── images/
  │   └── labels/
  └── val/
      ├── images/
      └── labels/

Example data.yaml:
  train: ./dataset/train/images
  val: ./dataset/val/images
  nc: 4
  names: ['person', 'helmet', 'safety_vest', 'safety_boot']
"""

import sys
import argparse
from pathlib import Path

def train_ppe_model(data_yaml: str, epochs: int = 50, batch_size: int = 16, imgsz: int = 640):
    try:
        from ultralytics import YOLO
    except ImportError:
        print("Ultralytics library not found. Install via: pip install ultralytics")
        sys.exit(1)

    print(f"Loading pretrained base model yolov8n.pt...")
    model = YOLO("yolov8n.pt")

    print(f"Starting training on dataset configuration: {data_yaml}")
    results = model.train(
        data=data_yaml,
        epochs=epochs,
        imgsz=imgsz,
        batch=batch_size,
        name="siteguard_ppe_model",
        save=True
    )

    # Save trained weights to models/best.pt
    best_weights = Path(model.trainer.save_dir) / "weights" / "best.pt"
    dest_path = Path("models") / "best.pt"
    dest_path.parent.mkdir(parents=True, exist_ok=True)

    if best_weights.exists():
        import shutil
        shutil.copy(best_weights, dest_path)
        print(f"\nTraining completed successfully!")
        print(f"Custom model weights saved to: {dest_path.resolve()}")
    else:
        print(f"Training completed, but weights file was not found at {best_weights}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train custom PPE YOLO model for SiteGuard AI")
    parser.add_argument("--data", type=str, default="data.yaml", help="Path to data.yaml dataset config file")
    parser.add_argument("--epochs", type=int, default=50, help="Number of training epochs")
    parser.add_argument("--batch", type=int, default=16, help="Batch size")
    parser.add_argument("--imgsz", type=int, default=640, help="Input image size")
    
    args = parser.parse_args()
    train_ppe_model(data_yaml=args.data, epochs=args.epochs, batch_size=args.batch, imgsz=args.imgsz)
