import mongoose from 'mongoose';

const placementSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    companyName: String, // for off-campus placements
    jobTitle: { type: String, required: true },
    package: { type: Number, required: true }, // LPA
    type: {
      type: String,
      enum: ['on-campus', 'off-campus', 'lateral', 'startup', 'government'],
      default: 'on-campus',
    },
    joiningDate: Date,
    location: String,
    offerLetterUrl: String,
    isVerified: { type: Boolean, default: false },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    rejectionReason: String,
    batch: Number,
    department: String,
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model('Placement', placementSchema);
