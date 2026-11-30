import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema({
  degree: String,
  branch: String,
  institution: String,
  board: String,
  percentage: Number,
  cgpa: Number,
  yearOfPassing: Number,
  backlogs: { type: Number, default: 0 },
});

const skillSchema = new mongoose.Schema({
  name: String,
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
});

const projectSchema = new mongoose.Schema({
  title: String,
  description: String,
  techStack: [String],
  link: String,
  repoLink: String,
});

const certificationSchema = new mongoose.Schema({
  name: String,
  issuer: String,
  issueDate: Date,
  expiryDate: Date,
  credentialId: String,
  credentialUrl: String,
});

const socialLinksSchema = new mongoose.Schema({
  linkedin: String,
  github: String,
  portfolio: String,
  twitter: String,
});

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    rollNumber: { type: String, unique: true, sparse: true },
    department: { type: String, trim: true },
    batch: { type: Number },
    semester: { type: Number },
    phone: { type: String, trim: true },
    dateOfBirth: Date,
    gender: { type: String, enum: ['male', 'female', 'other'] },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
    },
    education: {
      tenthDetails: educationSchema,
      twelfthDetails: educationSchema,
      graduationDetails: educationSchema,
    },
    skills: [skillSchema],
    projects: [projectSchema],
    certifications: [certificationSchema],
    socialLinks: socialLinksSchema,
    resume: {
      url: String,
      publicId: String,
      uploadedAt: Date,
    },
    isPlaced: { type: Boolean, default: false },
    placedAt: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    placementPackage: { type: Number },
    isEligible: { type: Boolean, default: true },
    profileCompleteness: { type: Number, default: 0 },
    bio: { type: String, maxlength: 500 },
    totalApplications: { type: Number, default: 0 },
    totalInterviews: { type: Number, default: 0 },
    totalOffers: { type: Number, default: 0 },
    bookmarkedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  },
  { timestamps: true }
);

// Compute profile completeness
studentSchema.methods.computeProfileCompleteness = function () {
  let score = 0;
  if (this.phone) score += 10;
  if (this.dateOfBirth) score += 5;
  if (this.gender) score += 5;
  if (this.education?.graduationDetails?.cgpa) score += 20;
  if (this.education?.tenthDetails?.percentage) score += 10;
  if (this.education?.twelfthDetails?.percentage) score += 10;
  if (this.skills?.length > 0) score += 15;
  if (this.resume?.url) score += 15;
  if (this.bio) score += 5;
  if (this.socialLinks?.linkedin) score += 5;
  this.profileCompleteness = score;
  return score;
};

export default mongoose.model('Student', studentSchema);
