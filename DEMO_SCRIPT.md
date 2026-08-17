# SiteGuard AI - 3 to 5 Minute Live Demonstration Script

Use this structured script to present **SiteGuard AI** during an interview or live project evaluation.

---

## ⏱️ Timeline & Demonstration Steps

### Minute 0:00 – 1:00: Problem & Project Overview
- **Opening Statement**: *"Good morning/afternoon. Today I'm demonstrating SiteGuard AI, a real-time computer vision system built to automate construction site safety and PPE compliance monitoring."*
- **The Problem**: *"Construction environments require strict PPE compliance—hard hats, high-vis vests, and safety boots. However, human supervisors cannot watch every CCTV feed 24/7."*
- **The Solution**: *"SiteGuard AI automatically analyzes live camera streams, tracks workers, checks PPE compliance spatially, triggers alerts on violations, and provides a real-time safety dashboard."*

### Minute 1:00 – 2:30: Live Dashboard & Real-Time Detection Showcase
- **Show Live Dashboard**: Open `http://localhost:3000`.
- **Point out Header & Stat Cards**:
  - *"Here is our industrial dark dashboard. In the top bar, you can see live system indicators including active camera feeds, loaded AI model weights, and system health status."*
  - *"The KPI cards show Total Workers Detected, Compliant Count, Active Violations, and Overall Safety Compliance Percentage."*
- **Highlight Live Feed**:
  - *"On the main canvas, the vision pipeline detects workers and associates PPE items spatially. Worker #1 is fully compliant with green bounding boxes and badges (`H`, `V`, `B`), while non-compliant workers trigger red alert bounding boxes."*
- **Highlight Live Worker Panel**:
  - *"The right-hand status panel breaks down each individual worker's compliance status: Helmet, Vest, and Boots."*

### Minute 2:30 – 3:30: Video File Upload & Interactive Controls
- **Demonstrate File Upload**:
  - *"The system supports live webcams, RTSP streams, and uploaded MP4 construction videos. Let me click 'Upload CCTV / Video File' and select a new construction scene file."*
  - Watch the stream instantly update and process the newly uploaded video file.
- **Showcase Violation Logs & Frame Snapshots**:
  - Scroll down to **Recent Violations Log**.
  - *"Every time a violation occurs, our compliance engine enforces a cooldown window to prevent alert spam, records the event in SQLite, and captures a frame snapshot. Clicking 'View' displays the exact frame snapshot."*

### Minute 3:30 – 4:30: System Settings & Analytics
- **Navigate to Settings**:
  - *"In the Settings tab, safety supervisors can dynamically adjust the YOLO confidence threshold slider, modify alert cooldown durations, or toggle required PPE items (e.g. enabling or disabling safety boots checking)."*
- **Navigate to Analytics**:
  - *"In the Analytics tab, management can view hourly safety compliance trends line charts and PPE violation distribution pie charts."*

### Minute 4:30 – 5:00: Conclusion & Technical Highlights
- **Closing Highlight**: *"To summarize, SiteGuard AI combines FastAPI, Ultralytics YOLO, WebSockets, SQLite, and React into a full-stack industrial safety platform that operates out of the box."*
