import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  LayoutDashboard, User, Briefcase, FileText, Trophy, Award, Megaphone, 
  Building2, MessageSquare, Bell, LogOut, Menu, X, ChevronRight, GraduationCap, 
  BarChart3, Users, Sparkles, Bookmark, Star, ExternalLink 
} from 'lucide-react';
import { logout } from '../store/slices/authSlice';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { getInitials } from '../lib/utils';
import api from '../lib/api';
import { setUnreadCount } from '../store/slices/notificationSlice';

const navItems = [
  { label: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
  { label: 'My Profile', path: '/student/profile', icon: User },
  { label: 'Browse Opportunities', path: '/student/jobs', icon: Briefcase },
  { label: 'Saved Jobs', path: '/student/saved-jobs', icon: Bookmark },
  { label: 'My Applications', path: '/student/applications', icon: FileText },
  { label: 'Placement Records', path: '/student/placements', icon: Trophy },
  { label: 'Companies', path: '/student/companies', icon: Building2 },
  { label: 'Company Reviews', path: '/student/reviews', icon: Star },
  { label: 'Interview Experiences', path: '/student/interviews', icon: MessageSquare },
  { label: 'My Achievements', path: '/student/achievements', icon: Award },
  { label: 'Announcements', path: '/student/announcements', icon: Megaphone },
  { label: 'Placement Stats', path: '/student/stats', icon: BarChart3 },
  { label: 'Placed Students', path: '/student/placed-students', icon: Users },
  { label: 'Hall of Fame', path: '/student/hall-of-fame', icon: Sparkles },
  { label: 'Notifications', path: '/student/notifications', icon: Bell },
];

export default function StudentLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { data } = await api.get('/notifications?limit=1');
        dispatch(setUnreadCount(data.unreadCount));
      } catch { }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80 shadow-lg transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 p-5 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-navy-900 via-blue-700 to-teal-500 flex items-center justify-center shadow-md shadow-blue-500/10">
            <GraduationCap className="text-white" size={22} />
          </div>
          <div>
            <h1 className="font-bold text-navy-950 text-sm tracking-tight">Hire<span className="text-blue-600">Hub</span></h1>
            <p className="text-[11px] text-teal-600 font-semibold uppercase tracking-wider">Student Portal</p>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {navItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-navy-950'
                }`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-100 space-y-2">
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-600 transition"
          >
            <span>Public Portal</span>
            <ExternalLink size={13} className="text-slate-400" />
          </Link>

          <div className="flex items-center gap-3 p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-bold">
                {user?.name ? getInitials(user.name) : 'S'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-navy-950 truncate">{user?.name}</p>
              <p className="text-[10px] text-teal-600 font-medium truncate">Enrolled Student</p>
            </div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-rose-600 transition-colors p-1" title="Sign Out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-navy-950/50 backdrop-blur-xs lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shadow-2xs">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-600 hover:text-navy-950 p-1">
            <Menu size={22} />
          </button>
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500">
            <span>Hire Hub</span>
            <ChevronRight size={13} />
            <span className="text-navy-950 font-semibold">Student Portal</span>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <NavLink
              to="/student/notifications"
              className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-navy-950 transition-colors"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </NavLink>
            <Link to="/student/profile">
              <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-blue-500/20">
                <AvatarImage src={user?.avatar} />
                <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-bold">
                  {user?.name ? getInitials(user.name) : 'S'}
                </AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
