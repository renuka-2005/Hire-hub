import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'Primary Resume', trim: true },
    fileName: { type: String, trim: true },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    fileSize: { type: Number },
    mimeType: { type: String },
    isPrimary: { type: Boolean, default: true },
  },
  { timestamps: true }
);

resumeSchema.index({ student: 1, isPrimary: 1 });
resumeSchema.index({ createdAt: -1 });

export default mongoose.model('Resume', resumeSchema);
