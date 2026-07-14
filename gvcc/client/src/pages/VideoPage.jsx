import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'

function formatTime(seconds) {

  const s = Math.max(0, Math.floor(seconds))
  const hh = Math.floor(s / 3600)
  const mm = Math.floor((s % 3600) / 60)
  const ss = s % 60
  if (hh > 0) return `${hh.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}:${ss.toString().padStart(2, '0')}`
  return `${mm.toString().padStart(2, '0')}:${ss.toString().padStart(2, '0')}`
}

export default function VideoPage() {
  const { videoId } = useParams()
  const videoRef = useRef(null)

  const [video, setVideo] = useState(null)
  const [bookmarks, setBookmarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [bmName, setBmName] = useState('')
  const [error, setError] = useState('')


  // Best-effort discourage screenshots (not true prevention for web).
  // We also block some common key combos.
  useEffect(() => {
    function onKeyDown(e) {
      const key = e.key?.toLowerCase?.() ?? ''
      const ctrl = e.ctrlKey || e.metaKey

      // Print Screen
      if (e.key === 'PrintScreen') {
        e.preventDefault()
        setError('Screenshots are discouraged while viewing learning content.')
        return
      }

      // Ctrl+P (print), Ctrl+S (save), Ctrl+Shift+S (save as)
      if (ctrl && (key === 'p' || key === 's')) {
        e.preventDefault()
        setError('Printing/Saving is discouraged while viewing learning content.')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

async function refresh() {
    const resV = await fetch(`http://localhost:3000/api/videos/${videoId}`)
    const v = await resV.json()
    setVideo(v)

    const resB = await fetch(`http://localhost:3000/api/videos/${videoId}/bookmarks`)
    const b = await resB.json()
    setBookmarks(b)
  }

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        await refresh()
      } catch (e) {
        setError('Failed to load video/bookmarks.')
      } finally {
        setLoading(false)
      }
    }
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId])

  const sortedBookmarks = useMemo(() => {
    return [...bookmarks].sort((a, b) => a.timestampSeconds - b.timestampSeconds)
  }, [bookmarks])

  async function addBookmark() {
    setError('')
    const player = videoRef.current
    if (!player) return

    const ts = Number(player.currentTime)
    if (!Number.isFinite(ts) || ts < 0) return

    const payload = {
      name: bmName.trim() === '' ? null : bmName.trim(),
      timestampSeconds: ts
    }

    const res = await fetch(`http://localhost:3000/api/videos/${videoId}/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    if (!res.ok) {
      setError('Failed to save bookmark.')
      return
    }

    setBmName('')
    await refresh()

    // Jump to bookmark moment after saving (optional UX)
    try {
      player.currentTime = ts
      player.play().catch(() => {})
    } catch {}
  }

  async function onBookmarkClick(ts) {
    setError('')
    const player = videoRef.current
    if (!player) return

    player.currentTime = ts
    // Ensure seek takes effect; play attempt is best-effort.
    try {
      await player.play()
    } catch {}
  }

  return (
    <div className="page">
      {loading ? (
        <div className="muted">Loading...</div>
      ) : !video ? (
        <div className="muted">Video not found.</div>
      ) : (
        <>
          <div className="videoHeader">
            <h2>{video.title}</h2>
            <div className="videoHeaderRight">
              {/* Explicit home navigation from the video page */}
              <a className="homeBtn" href="/">
                Home
              </a>
            </div>
          </div>
          {error ? <div className="alert">{error}</div> : null}


          <div className="videoLayout">
            <section className="playerCard">
              <video
                ref={videoRef}
                className="videoPlayer"
                controls
                preload="metadata"
                src={video.videoUrl}
                onContextMenu={(e) => e.preventDefault()}
              />

              <div className="bookmarkForm">
                <input
                  value={bmName}
                  onChange={(e) => setBmName(e.target.value)}
                  placeholder="Bookmark name (optional)"
                />
                <button onClick={addBookmark}>
                  Add Bookmark @ {videoRef.current ? formatTime(videoRef.current.currentTime) : '00:00'}
                </button>
              </div>
            </section>

            <aside className="bookmarksCard">
              <h3>Bookmarks</h3>
              {sortedBookmarks.length === 0 ? (
                <div className="muted">No bookmarks yet. Add one while watching.</div>
              ) : (
                <ul className="bookmarkList">
                  {sortedBookmarks.map((b) => (
                    <li key={b._id}>
                      <button className="bookmarkItem" onClick={() => onBookmarkClick(b.timestampSeconds)}>
                        <div className="bmLeft">
                          <div className="bmTime">{formatTime(b.timestampSeconds)}</div>
                          <div className="bmName">{b.name ? b.name : 'Bookmark'}</div>
                        </div>
                        <div className="bmGo">Resume</div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </aside>
          </div>

          <div className="hint">
            Screenshot protection is implemented as best-effort discouragement (key blocking + UX). True prevention in browsers requires DRM/secure streaming.
          </div>
        </>
      )}
    </div>
  )
}

