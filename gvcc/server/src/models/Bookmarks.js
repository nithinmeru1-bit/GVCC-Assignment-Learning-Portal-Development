import mongoose from 'mongoose'

const BookmarkSchema = new mongoose.Schema(
  {
    videoId: { type: mongoose.Schema.Types.ObjectId, ref: 'Video', required: true, index: true },
    name: { type: String, default: null },
    timestampSeconds: { type: Number, required: true },
  },
  { timestamps: true }
)

export default mongoose.model('Bookmark', BookmarkSchema)