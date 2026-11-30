# HireHub – College Placement & Career Management Portal

A full-stack MERN (MongoDB, Express.js, React JSX, Node.js) web application connecting the college Training and Placement Officer (TPO) with students.

---

## 👥 System Roles (Strictly 2 User Roles)
1. **TPO (Training & Placement Officer / Admin)**:
   - Full institutional administration: manage student records, companies, job postings, eligibility criteria, and application pipeline.
   - Verification of on-campus & off-campus placement records.
   - Verification of student achievements (Hall of Fame).
   - Content moderation of student-submitted company reviews and interview experiences.
   - Interactive placement analytics, department trends, and CSV report generation.
2. **Student**:
   - Register and manage complete profile (academics, 10th/12th/UG CGPA, backlogs, skills, projects, resumes).
   - Automatic eligibility evaluation for active job drives.
   - Apply for jobs, track multi-stage status history, and withdraw applications.
   - Save/bookmark jobs.
   - Submit off-campus placement records with offer letter proof.
   - Submit achievements across 11 categories (ICPC, SIH, LeetCode, GSoC, etc.).
   - Submit and browse multi-criteria company reviews and detailed interview experiences.
   - View verified college placement statistics with Recharts visualizations.

*Note: In accordance with architectural requirements, there are NO recruiter or company accounts, NO company login, and NO company-side job posting.*

---

## 🗄️ Database Models (16 Mongoose Models)
1. **User**: Authentication, role (`student` | `tpo`), password hashing, active status.
2. **Student**: Academic records, CGPA, graduation batch, department, backlogs, skills, projects, certifications, bookmarks.
3. **Company**: Informational profile, recruitment history, rating, locations, contact info.
4. **Job**: Title, company, job type, package CTC & breakdown, location, eligibility rules, rounds, vacancies, status.
5. **Application**: Job & student link, status (`applied`, `under_review`, `shortlisted`, `assessment_scheduled`, `interview_scheduled`, `selected`, `rejected`, `withdrawn`), timeline.
6. **ApplicationStatusHistory**: Complete audit log of status transitions, notes, and updating officer.
7. **Placement**: On-campus drives vs off-campus student submissions with offer letter verification.
8. **Achievement**: Hall of Fame entries across 11 categories (ICPC, SIH, LeetCode, Codeforces, GSoC, etc.) with proof and verification.
9. **CompanyReview**: Multi-criteria ratings (culture, work-life balance, learning, salary, growth), pros, cons, and TPO moderation.
10. **InterviewExperience**: Rounds breakdown, technical questions, HR questions, difficulty level, and preparation tips.
11. **Notification**: In-app notifications with links and read state.
12. **Resume**: Multiple resumes per student with primary designation.
13. **Bookmark**: Student saved jobs.
14. **Department**: Academic departments and HOD information.
15. **AcademicYear**: Academic years with active/current flags.
16. **Announcement**: Broadcast notices with audience and priority targeting.

---

## 🌐 API Routes (`/api/*`)
- `/api/auth` – Register, login, current user, change password, reset password.
- `/api/students` – Student profile, academics, resume upload, bookmarked jobs.
- `/api/companies` – Informational company directory and recruitment history.
- `/api/jobs` – Job listings, eligibility evaluation, and TPO job management.
- `/api/applications` – Apply, status pipeline, timeline history, and withdrawal.
- `/api/placements` – On-campus verification, off-campus submissions, placed students directory.
- `/api/achievements` – Hall of Fame submissions and TPO verification.
- `/api/reviews` – Company reviews with multi-criteria ratings and moderation.
- `/api/interviews` – Interview experiences with rounds, questions, and moderation.
- `/api/notifications` – Real-time student and admin in-app notifications.
- `/api/analytics` – Aggregate placement stats, department trends, and salary distributions.
- `/api/admin` – Institutional administration (departments, academic years, reports, system summary).

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/) (running locally on port 27017 or a MongoDB Atlas URI)

### 2. Backend Setup
```bash
cd server
npm install

# Configure environment variables
# Copy .env.example to .env and adjust if needed
copy .env.example .env

# Seed initial database with demo accounts, jobs, and placement records
npm run seed

# Start development server
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install

# Start Vite React development server
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 🔑 Demo Credentials (from Seed)
| Role | Email | Password | Access |
|---|---|---|---|
| **TPO Admin** | `tpo@college.edu` | `Admin@123` | Institutional management, verification, moderation, analytics |
| **Student (Placed)** | `aarav.patel@college.edu` | `Student@123` | CSE, CGPA 8.8, Google SDE-1 offer, reviews, achievements |
| **Student (Unplaced)** | `sneha.reddy@college.edu` | `Student@123` | IT, CGPA 8.2, active applicant, SIH Winner |
