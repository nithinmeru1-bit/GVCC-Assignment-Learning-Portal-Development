import React from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import VideoPage from './pages/VideoPage.jsx'

export default function App() {
  return (
    <div className="appShell">
      <header className="topBar">
        <div className="brand">Learning Portal</div>
        <nav className="nav">
          <Link to="/">Home</Link>
        </nav>
      </header>

      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/video/:videoId" element={<VideoPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

