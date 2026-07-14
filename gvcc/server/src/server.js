import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

/* global process, console */



const app = express()
app.use(helmet())
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
}))
app.use(express.json({ limit: '1mb' }))

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gvcc_learning_portal'

await mongoose.connect(mongoUri)

const Video = (await import('./models/Video.js')).default
const Bookmark = (await import('./models/Bookmark.js')).default

// Seed demo videos if empty
const demoSeeded = await Video.countDocuments()
console.log(`[videos] existing count: ${demoSeeded}`)
if (demoSeeded === 0) {
  const docs = [
    {
      title: 'AI Basics 1 - What is Machine Learning?',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1581092919535-7146a7b2a5a0?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'AI Basics 2 - Training vs Testing',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm',
      thumbnailUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'Neural Networks 3 - Perceptrons Intuition',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'Neural Networks 4 - Backpropagation Overview',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'Deep Learning 5 - Overfitting & Regularization',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'NLP 6 - Tokens & Embeddings',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'NLP 7 - Transformers (Conceptual)',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'Computer Vision 8 - Images to Features',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'Responsible AI 9 - Bias & Fairness',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerWaves.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    },
    {
      title: 'GenAI 10 - Prompting & Evaluation',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1516574990627-38d1fa3db5f4?auto=format&fit=crop&w=1200&q=60',
      durationLabel: 'AI Demo'
    }
  ]
  console.log(`[videos] seeding demo docs: ${docs.length}`)
  await Video.insertMany(docs)
  console.log('[videos] demo seed complete')
}





app.get('/api/videos', async (_req, res) => {

  const videos = await Video.find().sort({ createdAt: -1 }).lean()
  res.json(videos)
})

app.get('/api/videos/:videoId', async (req, res) => {
  const v = await Video.findById(req.params.videoId).lean()
  if (!v) return res.status(404).json({ message: 'Video not found' })
  res.json(v)
})

app.get('/api/videos/:videoId/bookmarks', async (req, res) => {
  const b = await Bookmark.find({ videoId: req.params.videoId })
    .sort({ timestampSeconds: 1, createdAt: 1 })
    .lean()
  res.json(b)
})

app.post('/api/videos/:videoId/bookmarks', async (req, res) => {
  const { name, timestampSeconds } = req.body || {}

  const ts = Number(timestampSeconds)
  if (!Number.isFinite(ts) || ts < 0) {
    return res.status(400).json({ message: 'timestampSeconds must be a non-negative number' })
  }

  const videoExists = await Video.exists({ _id: req.params.videoId })
  if (!videoExists) return res.status(404).json({ message: 'Video not found' })

  const bm = await Bookmark.create({
    videoId: req.params.videoId,
    name: name === '' ? null : name ?? null,
    timestampSeconds: ts
  })

  res.status(201).json(bm)
})

const port = process.env.PORT || 3000
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})

