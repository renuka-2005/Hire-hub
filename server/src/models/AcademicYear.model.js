import mongoose from 'mongoose';

const academicYearSchema = new mongoose.Schema(
  {
    year: { type: Number, required: true, unique: true },
    label: { type: String, required: true, trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
    isCurrent: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

academicYearSchema.index({ isCurrent: 1, isActive: 1 });

export default mongoose.model('AcademicYear', academicYearSchema);
