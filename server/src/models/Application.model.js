import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema({
  status: String,
  note: String,
  updatedAt: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
});

const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    resumeUrl: String,
    coverLetter: String,
    status: {
      type: String,
      enum: [
        'applied',
        'under_review',
        'shortlisted',
        'assessment_scheduled',
        'interview_scheduled',
        'interviewed',
        'selected',
        'rejected',
        'withdrawn',
        'on_hold',
      ],
      default: 'applied',
    },
    currentRound: { type: Number, default: 0 },
    timeline: [timelineSchema],
    tpoNotes: String,
    offeredPackage: Number,
    offerLetterUrl: String,
    joiningDate: Date,
    appliedAt: { type: Date, default: Date.now },
    isShortlisted: { type: Boolean, default: false },
    interviewScheduledAt: Date,
    interviewVenue: String,
    interviewMode: { type: String, enum: ['online', 'offline', 'hybrid'] },
    interviewLink: String,
  },
  { timestamps: true }
);

applicationSchema.index({ student: 1, job: 1 }, { unique: true });
applicationSchema.index({ job: 1, status: 1 });

export default mongoose.model('Application', applicationSchema);
