import mongoose from 'mongoose';

const applicationStatusHistorySchema = new mongoose.Schema(
  {
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    previousStatus: {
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
        null,
      ],
      default: null,
    },
    newStatus: {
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
      required: true,
    },
    note: { type: String, trim: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

applicationStatusHistorySchema.index({ application: 1, createdAt: -1 });
applicationStatusHistorySchema.index({ student: 1, job: 1 });

export default mongoose.model('ApplicationStatusHistory', applicationStatusHistorySchema);
