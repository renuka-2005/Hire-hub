import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true },
    logo: { type: String, default: '' },
    logoPublicId: String,
    industry: { type: String, trim: true },
    type: {
      type: String,
      enum: ['product', 'service', 'startup', 'mnc', 'government', 'ngo', 'other'],
      default: 'other',
    },
    website: String,
    description: String,
    headquarters: String,
    foundedYear: Number,
    employeeCount: String,
    techStack: [String],
    benefits: [String],
    contactPerson: {
      name: String,
      email: String,
      phone: String,
      designation: String,
    },
    socialLinks: {
      linkedin: String,
      twitter: String,
      glassdoor: String,
    },
    rating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    visitHistory: [
      {
        year: Number,
        studentsHired: Number,
        packages: { min: Number, max: Number, avg: Number },
      },
    ],
  },
  { timestamps: true }
);

companySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
  next();
});

export default mongoose.model('Company', companySchema);
