import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: String,
    writtenReview: { type: String, required: true },
    pros: String,
    cons: String,
    designation: { type: String, required: true },
    employmentType: { type: String, enum: ['full-time', 'internship'], required: true, default: 'full-time' },
    workCulture: { type: Number, min: 1, max: 5, required: true },
    workLifeBalance: { type: Number, min: 1, max: 5, required: true },
    learningOpportunities: { type: Number, min: 1, max: 5, required: true },
    salaryBenefits: { type: Number, min: 1, max: 5, required: true },
    careerGrowth: { type: Number, min: 1, max: 5, required: true },
    reviewDate: { type: Date, default: Date.now },
    isAnonymous: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: false },
    isRejected: { type: Boolean, default: false },
    rejectionReason: String,
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    moderatedAt: Date,
    helpfulVotes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

reviewSchema.index({ company: 1, student: 1, employmentType: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
