import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function Home() {
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        setError('')
        const res = await fetch('http://localhost:3000/api/videos')
        if (!res.ok) {
          throw new Error(`API error: ${res.status}`)
        }
        const data = await res.json()
        setVideos(data)
      } catch (e) {
        setError('Failed to load videos. Is the server running on port 3000 and MongoDB available?')
        setVideos([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="page">
      <h2>Available Videos</h2>
      {error ? <div className="alert">{error}</div> : null}
      {loading ? (
        <div className="muted">Loading...</div>
      ) : !error && videos.length === 0 ? (
        <div className="muted">No videos available.</div>
      ) : (
        <div className="videoGrid">
          {videos.map((v) => (
            <Link key={v._id} to={`/video/${v._id}`} className="videoCard">
              {v.thumbnailUrl ? (
                <img className="videoThumb" src={v.thumbnailUrl} alt={v.title} />
              ) : (
                <div className="videoThumb videoThumbFallback" />
              )}
              <div className="videoTitle">{v.title}</div>
              <div className="videoMeta">{v.durationLabel ?? ''}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}


