import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

import User from './models/User.model.js';
import Student from './models/Student.model.js';
import Company from './models/Company.model.js';
import Job from './models/Job.model.js';
import Application from './models/Application.model.js';
import ApplicationStatusHistory from './models/ApplicationStatusHistory.model.js';
import Placement from './models/Placement.model.js';
import Achievement from './models/Achievement.model.js';
import CompanyReview from './models/CompanyReview.model.js';
import InterviewExperience from './models/InterviewExperience.model.js';
import Notification from './models/Notification.model.js';
import Resume from './models/Resume.model.js';
import Bookmark from './models/Bookmark.model.js';
import Department from './models/Department.model.js';
import AcademicYear from './models/AcademicYear.model.js';
import Announcement from './models/Announcement.model.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusconnect';

async function seed() {
  try {
    console.log('Connecting to MongoDB at:', MONGO_URI);
    await mongoose.connect(MONGO_URI, { dbName: 'campusconnect' });
    console.log('Connected! Purging existing collections...');

    await Promise.all([
      User.deleteMany({}),
      Student.deleteMany({}),
      Company.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      ApplicationStatusHistory.deleteMany({}),
      Placement.deleteMany({}),
      Achievement.deleteMany({}),
      CompanyReview.deleteMany({}),
      InterviewExperience.deleteMany({}),
      Notification.deleteMany({}),
      Resume.deleteMany({}),
      Bookmark.deleteMany({}),
      Department.deleteMany({}),
      AcademicYear.deleteMany({}),
      Announcement.deleteMany({}),
    ]);

    console.log('Cleared existing data. Seeding Departments & Academic Years...');

    await Department.insertMany([
      { name: 'Computer Science and Engineering', code: 'CSE', hodName: 'Dr. Ramesh Sharma', description: 'Department of CSE' },
      { name: 'Information Technology', code: 'IT', hodName: 'Dr. Priya Nair', description: 'Department of IT' },
      { name: 'Electronics and Communication Engineering', code: 'ECE', hodName: 'Dr. K. V. Rao', description: 'Department of ECE' },
      { name: 'Mechanical Engineering', code: 'MECH', hodName: 'Dr. S. Mukherjee', description: 'Department of Mechanical' },
    ]);

    await AcademicYear.insertMany([
      { year: 2025, label: '2024-2025', isCurrent: false },
      { year: 2026, label: '2025-2026', isCurrent: true },
      { year: 2027, label: '2026-2027', isCurrent: false },
    ]);

    console.log('Seeding TPO Admin and Student Users...');

    const tpoUser = await User.create({
      name: 'TPO Officer',
      email: 'tpo@college.edu',
      password: 'Admin@123',
      role: 'tpo',
      isActive: true,
    });

    const studentUser1 = await User.create({
      name: 'Aarav Patel',
      email: 'aarav.patel@college.edu',
      password: 'Student@123',
      role: 'student',
      isActive: true,
    });

    const studentUser2 = await User.create({
      name: 'Sneha Reddy',
      email: 'sneha.reddy@college.edu',
      password: 'Student@123',
      role: 'student',
      isActive: true,
    });

    const student1 = await Student.create({
      user: studentUser1._id,
      rollNumber: '22CS001',
      department: 'Computer Science and Engineering',
      batch: 2026,
      semester: 7,
      phone: '9876543210',
      education: {
        tenthDetails: { degree: '10th', institution: 'St. Xavier School', board: 'CBSE', percentage: 92, yearOfPassing: 2020 },
        twelfthDetails: { degree: '12th', institution: 'Delhi Public School', board: 'CBSE', percentage: 90, yearOfPassing: 2022 },
        undergraduate: { degree: 'B.Tech', branch: 'Computer Science', institution: 'CampusConnect Engineering College', cgpa: 8.8, yearOfPassing: 2026, backlogs: 0 },
      },
      skills: [{ name: 'React' }, { name: 'Node.js' }, { name: 'MongoDB' }, { name: 'Python' }],
      profileCompleted: true,
      placementStatus: 'placed',
    });

    const student2 = await Student.create({
      user: studentUser2._id,
      rollNumber: '22IT045',
      department: 'Information Technology',
      batch: 2026,
      semester: 7,
      phone: '9876543211',
      education: {
        tenthDetails: { degree: '10th', institution: 'National High School', board: 'ICSE', percentage: 88, yearOfPassing: 2020 },
        twelfthDetails: { degree: '12th', institution: 'City Junior College', board: 'State Board', percentage: 86, yearOfPassing: 2022 },
        undergraduate: { degree: 'B.Tech', branch: 'Information Technology', institution: 'CampusConnect Engineering College', cgpa: 8.2, yearOfPassing: 2026, backlogs: 0 },
      },
      skills: [{ name: 'Java' }, { name: 'Spring Boot' }, { name: 'SQL' }],
      profileCompleted: true,
      placementStatus: 'unplaced',
    });

    console.log('Seeding Companies...');

    const google = await Company.create({
      name: 'Google',
      industry: 'Information Technology / Cloud / AI',
      website: 'https://careers.google.com',
      description: 'Google LLC is an American multinational corporation and technology company focusing on online advertising, search engine technology, cloud computing, computer software, and AI.',
      locations: ['Bangalore', 'Hyderabad', 'Pune'],
      rating: 4.8,
      recruitmentHistory: [
        { year: 2024, studentsHired: 5, averagePackage: 32 },
        { year: 2025, studentsHired: 7, averagePackage: 35 },
      ],
      createdBy: tpoUser._id,
    });

    const microsoft = await Company.create({
      name: 'Microsoft',
      industry: 'Software & Cloud Computing',
      website: 'https://careers.microsoft.com',
      description: 'Microsoft Corporation is a multinational technology corporation producing computer software, consumer electronics, personal computers, and related services.',
      locations: ['Hyderabad', 'Bangalore', 'Noida'],
      rating: 4.7,
      recruitmentHistory: [
        { year: 2024, studentsHired: 8, averagePackage: 28 },
        { year: 2025, studentsHired: 12, averagePackage: 30 },
      ],
      createdBy: tpoUser._id,
    });

    console.log('Seeding Jobs with Eligibility Criteria...');

    const sdeJob = await Job.create({
      title: 'Software Development Engineer I',
      company: google._id,
      type: 'full-time',
      description: 'Join our Core Systems team to design, build, and deploy large-scale distributed cloud applications.',
      location: 'Bangalore, India',
      salaryMin: 28,
      salaryMax: 34,
      openings: 5,
      applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      eligibility: {
        minCGPA: 8.0,
        allowedBranches: ['Computer Science and Engineering', 'Information Technology'],
        allowedBatches: [2026],
        maxBacklogs: 0,
      },
      skills: ['Data Structures & Algorithms', 'C++', 'Java', 'Distributed Systems'],
      status: 'active',
      createdBy: tpoUser._id,
    });

    const cloudConsultantJob = await Job.create({
      title: 'Cloud Solutions Associate',
      company: microsoft._id,
      type: 'full-time',
      description: 'Work with enterprise clients worldwide to architect resilient Azure cloud infrastructures.',
      location: 'Hyderabad, India',
      salaryMin: 22,
      salaryMax: 26,
      openings: 8,
      applicationDeadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      eligibility: {
        minCGPA: 7.5,
        allowedBranches: ['Computer Science and Engineering', 'Information Technology', 'Electronics and Communication Engineering'],
        allowedBatches: [2026],
        maxBacklogs: 0,
      },
      skills: ['Cloud Architecture', 'Networking', 'Python', 'Linux'],
      status: 'active',
      createdBy: tpoUser._id,
    });

    console.log('Seeding Applications and Status History...');

    const app1 = await Application.create({
      job: sdeJob._id,
      company: google._id,
      student: student1._id,
      status: 'selected',
      appliedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      timeline: [
        { status: 'applied', note: 'Application submitted successfully' },
        { status: 'shortlisted', note: 'CGPA criteria verified' },
        { status: 'assessment_scheduled', note: 'Online test scheduled' },
        { status: 'interview_scheduled', note: 'Technical rounds 1 & 2' },
        { status: 'selected', note: 'Selected for SDE-1' },
      ],
    });

    await ApplicationStatusHistory.create({
      application: app1._id,
      student: student1._id,
      job: sdeJob._id,
      previousStatus: 'interview_scheduled',
      newStatus: 'selected',
      note: 'Congratulations! Selected for Google SDE-1.',
      updatedBy: tpoUser._id,
    });

    await Application.create({
      job: cloudConsultantJob._id,
      company: microsoft._id,
      student: student2._id,
      status: 'applied',
      appliedAt: new Date(),
      timeline: [
        { status: 'applied', note: 'Application submitted' },
      ],
    });

    console.log('Seeding Placements (On-Campus and Off-Campus)...');

    await Placement.create({
      student: student1._id,
      company: google._id,
      jobTitle: 'Software Development Engineer I',
      package: 34,
      type: 'on-campus',
      batch: 2026,
      department: 'Computer Science and Engineering',
      joiningDate: new Date('2026-07-01'),
      isVerified: true,
      verifiedBy: tpoUser._id,
      verifiedAt: new Date(),
    });

    console.log('Seeding Hall of Fame Achievements...');

    await Achievement.create({
      student: student1._id,
      title: 'ICPC Amritapuri Regionalist 2024',
      competitionName: 'ACM-ICPC Asia Amritapuri Regional Contest',
      category: 'ICPC',
      rank: 'Rank 42',
      date: new Date('2024-12-15'),
      description: 'Qualified for ICPC Regional finals among top 100 competitive programming teams in India.',
      verificationLink: 'https://icpc.global',
      isVerified: true,
      verifiedBy: tpoUser._id,
      verifiedAt: new Date(),
      isPublic: true,
    });

    await Achievement.create({
      student: student2._id,
      title: 'Smart India Hackathon Winner 2024',
      competitionName: 'Smart India Hackathon (Hardware & Software Edition)',
      category: 'Smart India Hackathon',
      rank: '1st Prize (Problem Statement ID: SIH1422)',
      date: new Date('2024-09-20'),
      description: 'Built an AI-driven disaster relief drone routing and allocation platform for NDRF.',
      verificationLink: 'https://sih.gov.in',
      isVerified: true,
      verifiedBy: tpoUser._id,
      verifiedAt: new Date(),
      isPublic: true,
    });

    console.log('Seeding Company Reviews & Interview Experiences...');

    await CompanyReview.create({
      company: google._id,
      student: student1._id,
      rating: 4.8,
      designation: 'Software Engineering Intern',
      employmentType: 'internship',
      workCulture: 5,
      workLifeBalance: 4,
      learningOpportunities: 5,
      salaryBenefits: 5,
      careerGrowth: 5,
      pros: 'Unmatched mentorship, brilliant engineering scale, generous food and wellness perks.',
      cons: 'Processes can occasionally be bureaucratic across cross-timezone teams.',
      writtenReview: 'An unforgettable 6-month internship where I shipped code to millions of users.',
      isApproved: true,
      moderatedBy: tpoUser._id,
      moderatedAt: new Date(),
    });

    await InterviewExperience.create({
      company: google._id,
      student: student1._id,
      jobRole: 'Software Development Engineer I',
      interviewYear: 2025,
      rounds: [
        { roundName: 'Online Assessment', description: '2 medium-hard LeetCode algorithmic problems on graphs and DP.' },
        { roundName: 'Technical Round 1', description: 'Deep dive into Binary Trees and System Design basics.' },
        { roundName: 'Googleyness & Leadership', description: 'Behavioral questions regarding teamwork and ethics.' },
      ],
      technicalQuestions: [
        'Find the shortest path in a weighted DAG with negative cycles',
        'Design an LRU cache with O(1) get and put',
      ],
      hrQuestions: [
        'Tell me about a time you had a technical disagreement with a team member and how you resolved it.',
      ],
      overallExperience: 'Structured and smooth interview rounds with supportive interviewers who value problem-solving methodology.',
      difficulty: 'hard',
      tips: 'Master Striver SDE sheet and practice communicating your thought process out loud.',
      isApproved: true,
      moderatedBy: tpoUser._id,
      moderatedAt: new Date(),
    });

    console.log('Seeding Announcements & Notifications...');

    await Announcement.create({
      title: 'Google SDE Campus Drive - Results Announced!',
      content: 'We are thrilled to announce the selections for Google Campus Drive 2025-2026. Congratulations to all shortlisted and selected candidates!',
      type: 'placement',
      priority: 'high',
      targetAudience: { all: true },
      postedBy: tpoUser._id,
      isActive: true,
    });

    await Notification.create({
      recipient: studentUser1._id,
      title: 'Congratulations!',
      message: 'You have been selected for Google Software Development Engineer I.',
      type: 'placement_verified',
      link: '/student/applications',
    });

    console.log('\n=============================================');
    console.log(' DATABASE SEEDED SUCCESSFULLY!');
    console.log('=============================================');
    console.log('TPO Admin Account:');
    console.log('  Email:    tpo@college.edu');
    console.log('  Password: Admin@123\n');
    console.log('Student Accounts:');
    console.log('  Email:    aarav.patel@college.edu');
    console.log('  Password: Student@123\n');
    console.log('  Email:    sneha.reddy@college.edu');
    console.log('  Password: Student@123');
    console.log('=============================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error during database seeding:', error);
    process.exit(1);
  }
}

seed();
