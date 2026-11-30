import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import TPOLayout from './layouts/TPOLayout';
import StudentLayout from './layouts/StudentLayout';

// Public Pages
import Home from './pages/public/Home';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// TPO Pages
import TPODashboard from './pages/tpo/Dashboard';
import ManageStudents from './pages/tpo/ManageStudents';
import ManageCompanies from './pages/tpo/ManageCompanies';
import ManageJobs from './pages/tpo/ManageJobs';
import ManageApplications from './pages/tpo/ManageApplications';
import ManagePlacements from './pages/tpo/ManagePlacements';
import ManageAchievements from './pages/tpo/ManageAchievements';
import ManageAnnouncements from './pages/tpo/ManageAnnouncements';
import ManageReviews from './pages/tpo/ManageReviews';
import ManageInterviews from './pages/tpo/ManageInterviews';
import Analytics from './pages/tpo/Analytics';
import Reports from './pages/tpo/Reports';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import JobListings from './pages/student/JobListings';
import JobDetail from './pages/student/JobDetail';
import MyApplications from './pages/student/MyApplications';
import MyPlacements from './pages/student/MyPlacements';
import MyAchievements from './pages/student/MyAchievements';
import Announcements from './pages/student/Announcements';
import Companies from './pages/student/Companies';
import CompanyDetail from './pages/student/CompanyDetail';
import InterviewExperiences from './pages/student/InterviewExperiences';
import SavedJobs from './pages/student/SavedJobs';
import CompanyReviews from './pages/student/CompanyReviews';
import PlacementStats from './pages/student/PlacementStats';
import ExplorePlacements from './pages/student/ExplorePlacements';
import HallOfFame from './pages/student/HallOfFame';
import Notifications from './pages/shared/Notifications';

// Guards
function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  if (isAuthenticated) {
    return <Navigate to={user?.role === 'tpo' ? '/tpo/dashboard' : '/student/dashboard'} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      {/* Public Pages Layout */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/stats" element={<PlacementStats />} />
        <Route path="/placed-students" element={<ExplorePlacements />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/companies/:id" element={<CompanyDetail />} />
        <Route path="/hall-of-fame" element={<HallOfFame />} />
        <Route path="/announcements" element={<Announcements />} />
      </Route>

      {/* Auth */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* TPO Routes */}
      <Route path="/tpo" element={<ProtectedRoute role="tpo"><TPOLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TPODashboard />} />
        <Route path="students" element={<ManageStudents />} />
        <Route path="companies" element={<ManageCompanies />} />
        <Route path="jobs" element={<ManageJobs />} />
        <Route path="applications" element={<ManageApplications />} />
        <Route path="placements" element={<ManagePlacements />} />
        <Route path="achievements" element={<ManageAchievements />} />
        <Route path="announcements" element={<ManageAnnouncements />} />
        <Route path="reviews" element={<ManageReviews />} />
        <Route path="interviews" element={<ManageInterviews />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>

      {/* Student Routes */}
      <Route path="/student" element={<ProtectedRoute role="student"><StudentLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="jobs" element={<JobListings />} />
        <Route path="saved-jobs" element={<SavedJobs />} />
        <Route path="jobs/:id" element={<JobDetail />} />
        <Route path="applications" element={<MyApplications />} />
        <Route path="placements" element={<MyPlacements />} />
        <Route path="achievements" element={<MyAchievements />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="companies" element={<Companies />} />
        <Route path="companies/:id" element={<CompanyDetail />} />
        <Route path="reviews" element={<CompanyReviews />} />
        <Route path="interviews" element={<InterviewExperiences />} />
        <Route path="stats" element={<PlacementStats />} />
        <Route path="placed-students" element={<ExplorePlacements />} />
        <Route path="hall-of-fame" element={<HallOfFame />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
