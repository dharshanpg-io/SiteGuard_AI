# SiteGuard AI - Model Placement & Configuration Guide

This directory holds the custom-trained YOLO model weights for construction PPE detection.

## Default Expected Model Path

Place your trained PyTorch weights file at:
```
siteguard-ai/models/best.pt
```

## Expected YOLO Classes
Your custom YOLO model should be trained to detect the following classes (or equivalent names):
- `person` (or `human`, `worker`)
- `helmet` (or `hard_hat`, `hardhat`, `head_protection`)
- `safety_vest` (or `vest`, `hi_vis`)
- `safety_boot` (or `boots`, `footwear`)

## Heuristic Fallback & Demo Mode
If `models/best.pt` is not present when launching the application:
1. SiteGuard AI will gracefully log a warning and fall back to standard `yolov8n.pt`.
2. The vision engine automatically activates **Demo Heuristic Mode**, detecting workers and dynamically analyzing HSV color spectrums (high-visibility fluorescent yellows, oranges, and boot region contrasts) to estimate PPE compliance on the live CCTV stream.
3. This ensures the full application dashboard, alerts, WebSockets streaming, and SQLite database function **100% out of the box** without requiring external dataset downloads!

## Fine-Tuning Your Custom Model
To train your own PPE model on custom dataset:
```bash
python train.py --data path/to/data.yaml --epochs 50 --batch 16
```
The script will automatically copy the generated `best.pt` weights file into this `models/` directory.
