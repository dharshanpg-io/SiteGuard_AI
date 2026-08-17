# SiteGuard AI – Real-Time Construction PPE Compliance Monitoring System

> **SiteGuard AI** is a software-only computer vision intelligence platform designed to monitor live CCTV feeds, webcam streams, and uploaded construction videos. It automatically detects workers, verifies Personal Protective Equipment (PPE) compliance (Hard Hats, Safety Vests, Safety Boots), logs violations with timestamped snapshots into a local database, and provides real-time alerts on a dark industrial safety dashboard.

---

## 🚀 Key Features

- **Multi-Source Video Stream Ingestion**: Live webcam, uploaded MP4/AVI files, RTSP URLs, or synthetic construction site demo videos.
- **Worker & PPE Object Detection**: Powered by Ultralytics YOLO with fallback support for standard weights.
- **Spatial PPE Association Engine**: Evaluates spatial overlap heuristics to associate head (helmet), torso (safety vest), and feet (boots) bounding regions directly to individual tracked workers.
- **Centroid Multi-Object Tracking**: Assigns anonymous tracking IDs (`Worker #1`, `Worker #2`) to eliminate face recognition privacy concerns.
- **Alert Debounce & Cooldown Engine**: Prevents database bloating and alert spam by enforcing configurable per-worker cooldown windows (e.g. 10s default).
- **Industrial Safety Dashboard**: Modern React + Vite + Tailwind CSS dark-mode interface featuring live WebSockets video canvas, KPI metrics, violation audit history, worker roster, analytics charts (Recharts), and system settings.
- **Out-of-the-Box Demo Mode**: Generates synthetic construction site footage automatically if no camera or custom model is attached, allowing zero-setup interview demonstrations.

---

## 🛠️ Technology Stack

- **Backend**: Python 3.13+, FastAPI, OpenCV, Ultralytics YOLO, SQLAlchemy, Async WebSockets, Pydantic.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons, Axios.
- **Database**: SQLite (`database.db`).
- **Testing**: Python `unittest`.

---

## 📁 System Architecture & Directory Structure

```
siteguard-ai/
├── backend/
│   ├── main.py                  # FastAPI application entrypoint
│   ├── config.py                # Environment & runtime settings
│   ├── requirements.txt         # Python dependencies
│   ├── api/
│   │   ├── router.py            # API router aggregator
│   │   ├── websockets.py        # Real-time WebSocket streaming handler
│   │   └── endpoints/           # REST endpoints (dashboard, violations, workers, camera, analytics, settings)
│   ├── vision/
│   │   ├── detector.py          # YOLO detection engine + fallback handler
│   │   ├── association.py       # Spatial worker-PPE association algorithm
│   │   ├── tracker.py           # Centroid worker tracking
│   │   └── compliance_engine.py # Compliance evaluation & cooldown logic
│   ├── services/
│   │   └── video_stream.py      # Frame ingestion & background thread manager
│   ├── database/
│   │   ├── db.py                # SQLite database session & engine
│   │   ├── models.py            # SQLAlchemy database schemas
│   │   └── crud.py              # Database queries
│   └── utils/
│       └── demo_generator.py    # Synthetic demo video generator
├── frontend/
│   ├── package.json             # Node dependencies
│   ├── vite.config.ts           # Vite development server & proxy configuration
│   ├── tailwind.config.js       # Industrial dark theme design tokens
│   └── src/
│       ├── App.tsx              # Main layout & WebSockets listener
│       ├── components/          # Reusable UI components (Navbar, Sidebar, LiveFeed, StatCard, etc.)
│       ├── pages/               # Application view pages (Dashboard, LiveMonitoring, Violations, Workers, Analytics, Settings)
│       └── services/            # REST API client & WebSockets manager
├── models/
│   ├── README.md                # Model placement instructions
│   └── best.pt                  # Destination for fine-tuned custom YOLO weights
├── data/
│   ├── videos/                  # Uploaded & demo videos
│   └── violations/              # Saved violation frame screenshots
├── train.py                     # Fine-tuning script for custom PPE dataset
├── test_backend.py              # Automated unit test suite
├── INTERVIEW_NOTES.md           # Architecture deep-dive & interview Q&A
└── DEMO_SCRIPT.md               # 3-5 minute demonstration guide
```

---

## 💻 Quick Start Guide

### 1. Backend Setup

From the `siteguard-ai` root directory:

```bash
# Create and activate Python virtual environment
python -m venv venv

# Windows PowerShell:
venv\Scripts\activate

# Install backend dependencies
pip install -r backend/requirements.txt

# Run test suite to verify vision & compliance logic
python test_backend.py

# Launch FastAPI backend server
uvicorn backend.main:app --reload --port 8000
```
Backend API interactive documentation will be accessible at: `http://localhost:8000/docs`.

### 2. Frontend Setup

In a separate terminal window:

```bash
cd frontend

# Install Node dependencies
npm install

# Launch React Vite development server
npm run dev -- --port 3000
```
Open your browser and navigate to: `http://localhost:3000`.

---

## 🎯 How to Demonstrate in an Interview

1. **Start Backend & Frontend**: Run the commands above.
2. **Open Dashboard (`http://localhost:3000`)**: The system will automatically generate a synthetic construction CCTV stream and display real-time bounding boxes, worker tracking IDs (`Worker #1`, `Worker #2`), compliance badges, and logged violation events.
3. **Showcase Upload Feature**: Click **Upload CCTV / Video File** on the dashboard and select any sample MP4 construction video to process.
4. **Demonstrate System Settings**: Navigate to **Settings** and adjust the confidence threshold slider or toggle required PPE items (e.g., toggle Safety Boots requirement) to watch the live compliance status update dynamically.
5. **Showcase Audit Log & Analytics**: Navigate to **Violations** to inspect screenshot frames of recorded safety violations, and view compliance trend graphs in **Analytics**.

---

## ⚙️ Model Training & Custom Weights Setup

Place custom fine-tuned YOLO model weights at:
```
siteguard-ai/models/best.pt
```

To train a custom model using a YOLO-format PPE dataset:
```bash
python train.py --data path/to/data.yaml --epochs 50 --batch 16
```

---

## 🔒 Privacy & Safety Disclaimers

- SiteGuard AI uses anonymous spatial tracking IDs (`Worker #1`, `Worker #2`) and **does not perform facial recognition**.
- AI safety flags are intended as supervisory assistance tools; final safety decisions must be confirmed by qualified site personnel.
