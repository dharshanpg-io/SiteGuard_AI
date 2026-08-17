# SiteGuard AI - Interview Preparation & Architectural Notes

This document provides deep technical background, architectural justification, design trade-offs, and expected interview questions with model answers for presenting **SiteGuard AI**.

---

## 1. Executive Summary & Problem Context

- **Problem**: Construction sites deploy CCTV cameras, but manual surveillance by safety supervisors is prone to human fatigue. Unnoticed PPE non-compliance (missing hard hats, safety vests, or safety boots) leads to preventable workplace injuries and regulatory fines.
- **Solution**: A software-only, automated computer vision platform that ingests live CCTV, webcam, or video feeds, tracks workers anonymously, evaluates PPE compliance spatially, records debounced violation events in SQLite, and presents safety intelligence on a real-time industrial React dashboard.

---

## 2. System Architecture & Technical Rationale

### Why Ultralytics YOLO?
- **Real-Time Speed**: Single-shot detector architecture achieves high frame-rates (30+ FPS on GPU, 15+ FPS on standard CPUs).
- **Custom Fine-Tuning Capability**: Native support for transfer learning on custom PPE datasets with standardized bounding box output formats.
- **Edge Deployment Compatibility**: Can easily be exported to ONNX, TensorRT, or OpenVINO for deployment on edge devices like NVIDIA Jetson or Raspberry Pi.

### How Worker-PPE Spatial Association Works
Rather than treating PPE detections as floating independent objects, SiteGuard AI implements a spatial containment algorithm:
1. **Worker Region Partitioning**: Detected person bounding box $B_{person} = [x_1, y_1, x_2, y_2]$ is divided into candidate spatial zones:
   - **Head Region**: Top 35% of height ($[y_1, y_1 + 0.35h]$).
   - **Torso Region**: Middle 20%–75% of height ($[y_1 + 0.20h, y_1 + 0.75h]$).
   - **Feet Region**: Bottom 35% of height ($[y_1 + 0.65h, y_2]$).
2. **Containment & Overlap Ratio**: Intersection-Over-Union (IoU) and containment ratios check whether detected helmets, vests, or boots overlap with the corresponding candidate zone of each tracked worker.

### Alert Cooldown & Debounce Mechanism
- **Challenge**: Processing video at 15 FPS means a single non-compliant worker standing in frame would produce 900 database records in 60 seconds.
- **Solution**: A per-worker tracking ID cooldown timer (`self.last_alert_time[worker_id]`). When a violation is detected, an event is logged and an alert is dispatched, but subsequent alerts for the same worker ID are suppressed until the configurable cooldown period (e.g., 10 seconds) has elapsed.

---

## 3. Top Interview Questions & Recommended Answers

### Q1: "How does your system handle video feeds when a custom PPE model is not yet trained or loaded?"
> **Answer**: "SiteGuard AI features a graceful **Heuristic Fallback Engine**. If custom weights (`models/best.pt`) are absent, the vision pipeline loads standard YOLO to detect human figures and performs spatial HSV color spectrum analysis (detecting high-visibility fluorescent yellow/orange vests, hard hat luminance, and boot contrast) on head, torso, and feet sub-regions. This ensures the entire full-stack application—WebSockets streaming, SQLite database logging, real-time alerts, and frontend UI—is 100% operational out-of-the-box for demonstrations."

### Q2: "How do you preserve worker privacy on CCTV feeds?"
> **Answer**: "We explicitly avoid facial recognition algorithms and biometric storage. Instead, we use centroid-based multi-object tracking to assign anonymous, session-bound tracking codes (`Worker #1`, `Worker #2`). No personal identifiable information (PII) is stored."

### Q3: "How would you scale this system to 50 simultaneous CCTV cameras across multiple construction sites?"
> **Answer**:
> 1. **Microservices & Queue Architecture**: Separate video decoding/inference into worker nodes using Celery / Redis or Kafka pipelines.
> 2. **Database Migration**: Migrate local SQLite to PostgreSQL / TimescaleDB for high-throughput time-series violation analytics.
> 3. **Edge AI Inference**: Deploy lightweight YOLO ONNX models directly on edge camera hardware or local gateway devices (NVIDIA Jetson), transmitting only structured telemetry payloads and metadata rather than raw uncompressed video streams.
