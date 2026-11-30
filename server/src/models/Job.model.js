import mongoose from 'mongoose';

const eligibilitySchema = new mongoose.Schema({
  minCGPA: { type: Number, default: 0 },
  minTenthPercentage: { type: Number, default: 0 },
  minTwelfthPercentage: { type: Number, default: 0 },
  maxBacklogs: { type: Number, default: 0 },
  allowedBranches: [String],
  allowedBatches: [Number],
  skills: [String],
  otherCriteria: String,
});

const roundSchema = new mongoose.Schema({
  name: String,
  description: String,
  date: Date,
  venue: String,
  isOnline: { type: Boolean, default: false },
  link: String,
});

const jobSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['full-time', 'internship', 'contract', 'part-time'],
      required: true,
    },
    description: { type: String, required: true },
    responsibilities: [String],
    requirements: [String],
    skills: [String],
    location: { type: String },
    isRemote: { type: Boolean, default: false },
    salaryMin: Number,
    salaryMax: Number,
    stipend: Number, // for internship
    duration: String, // for internship
    openings: { type: Number, default: 1 },
    applicationDeadline: { type: Date, required: true },
    status: {
      type: String,
      enum: ['draft', 'active', 'closed', 'cancelled'],
      default: 'active',
    },
    eligibility: eligibilitySchema,
    rounds: [roundSchema],
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    totalApplications: { type: Number, default: 0 },
    shortlistedCount: { type: Number, default: 0 },
    selectedCount: { type: Number, default: 0 },
    tags: [String],
    isHighlighted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

jobSchema.index({ company: 1, status: 1 });
jobSchema.index({ applicationDeadline: 1 });
jobSchema.index({ type: 1 });

export default mongoose.model('Job', jobSchema);
