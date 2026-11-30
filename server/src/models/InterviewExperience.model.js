import mongoose from 'mongoose';

const interviewExperienceSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    companyName: { type: String, trim: true },
    jobRole: { type: String, required: true, trim: true },
    interviewYear: { type: Number, required: true },
    interviewDate: Date,
    result: { type: String, enum: ['selected', 'rejected', 'pending', 'ghosted'], default: 'selected' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'very_hard'], default: 'medium' },
    rounds: [
      {
        roundName: String,
        description: String,
        questions: [String],
        tips: String,
        duration: String,
      },
    ],
    technicalQuestions: [String],
    hrQuestions: [String],
    overallExperience: { type: String, required: true },
    tips: String,
    resources: [{ title: String, url: String }],
    isAnonymous: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: false },
    isRejected: { type: Boolean, default: false },
    rejectionReason: String,
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    moderatedAt: Date,
    upvotes: { type: Number, default: 0 },
    tags: [String],
  },
  { timestamps: true }
);

export default mongoose.model('InterviewExperience', interviewExperienceSchema);
