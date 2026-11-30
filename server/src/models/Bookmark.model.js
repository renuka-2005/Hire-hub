import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    notes: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

bookmarkSchema.index({ student: 1, job: 1 }, { unique: true });
bookmarkSchema.index({ student: 1, createdAt: -1 });

export default mongoose.model('Bookmark', bookmarkSchema);
