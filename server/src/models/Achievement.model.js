import mongoose from 'mongoose';

export const ACHIEVEMENT_CATEGORIES = [
  'ICPC',
  'Codeforces',
  'CodeChef',
  'LeetCode',
  'Hackathons',
  'Smart India Hackathon',
  'Research publications',
  'Open-source contributions',
  'Google Summer of Code',
  'Technical certifications',
  'Entrepreneurship',
];

const achievementSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    title: { type: String, required: true, trim: true },
    competitionName: { type: String, trim: true },
    rank: { type: String, trim: true },
    category: {
      type: String,
      enum: ACHIEVEMENT_CATEGORIES,
      required: true,
      default: 'Hackathons',
    },
    date: Date,
    description: String,
    organization: String,
    proofUrl: String,
    proofPublicId: String,
    verificationLink: String,
    isVerified: { type: Boolean, default: false },
    isRejected: { type: Boolean, default: false },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    rejectionReason: String,
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Achievement', achievementSchema);
