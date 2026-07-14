# GVCC Learning Portal (MERN)

## Features
- Video learning portal
- Multi-bookmarks per video (optional name + timestamp)
- Click a bookmark to resume playback from that timestamp
- Persistent bookmarks via MongoDB
- Screenshot discouragement (best-effort) with documented limitations

## Screenshot protection approach (best-effort)
Web browsers cannot truly block screenshots/capture without DRM/secure streaming.
This project implements discouragement:
- Blocks PrintScreen and common Ctrl+P / Ctrl+S key combinations
- Disables right-click context menu on the video
- Adds an on-screen warning/error message

## Setup
### 1) Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### 2) Install dependencies
From `c:/GVCC`:
```bash
npm install
```

### 3) Run
In two terminals:
- Terminal A (server):
```bash
npm run dev -w server
```
- Terminal B (client):
```bash
npm run dev -w client
```
Client runs on `http://localhost:5173`.
Server runs on `http://localhost:5000`.

## Notes
- Demo videos are auto-seeded on first run (MDN sample mp4/webm URLs). Replace `videoUrl` in `server/src/server.js` with your own for final submission.

