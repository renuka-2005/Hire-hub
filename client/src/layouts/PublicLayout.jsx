import { useState } from 'react';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { GraduationCap, BarChart3, Users, Building2, Sparkles, Megaphone, LogIn, UserPlus, Menu, X, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Placement Stats', path: '/stats', icon: BarChart3 },
    { label: 'Placed Students', path: '/placed-students', icon: Users },
    { label: 'Companies', path: '/companies', icon: Building2 },
    { label: 'Hall of Fame', path: '/hall-of-fame', icon: Sparkles },
    { label: 'Announcements', path: '/announcements', icon: Megaphone },
  ];

  const handleDashboardRedirect = () => {
    if (user?.role === 'tpo') {
      navigate('/tpo/dashboard');
    } else {
      navigate('/student/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Notice Banner */}
      <div className="bg-navy-950 text-slate-300 text-xs py-2 px-4 border-b border-navy-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
            <span>Welcome to the Official Training & Placement Portal (Hire Hub)</span>
          </div>
          {/* <div className="hidden sm:flex items-center gap-4 text-slate-400">
            <span>Accredited NAAC A++ Institution</span>
            <span>•</span>
            <span>placement@college.edu</span>
          </div> */}
        </div>
      </div>

      {/* Main SaaS Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-navy-900 via-blue-700 to-teal-500 flex items-center justify-center shadow-md shadow-blue-500/10">
              <GraduationCap className="text-white" size={22} />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-navy-950">Hire<span className="text-blue-600">Hub</span></span>
              <span className="block text-[10px] text-teal-700 font-semibold tracking-wider uppercase">Career Management Portal</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:text-navy-950 hover:bg-slate-100/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Button
                onClick={handleDashboardRedirect}
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm font-medium flex items-center gap-2"
              >
                <span>My Dashboard</span>
                <ArrowRight size={16} />
              </Button>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="text-slate-700 hover:text-navy-950 font-medium">
                    <LogIn size={16} className="mr-1.5 text-blue-600" />
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white shadow-sm font-medium">
                    <UserPlus size={16} className="mr-1.5" />
                    Student Register
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:text-navy-950 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-2">
            {navLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
              {isAuthenticated ? (
                <Button onClick={handleDashboardRedirect} className="w-full bg-blue-600 text-white">
                  My Dashboard
                </Button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">Sign In</Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-blue-600 text-white">Student Register</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Modern SaaS Footer */}
      <footer className="bg-navy-950 text-slate-400 border-t border-navy-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4 md:col-span-1">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                  <GraduationCap size={20} />
                </div>
                <span className="text-xl font-bold text-white">Hire<span className="text-teal-400">Hub</span></span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Centralized placement and career lifecycle management ecosystem bridging institutional students with world-class recruitment drives.
              </p>
              <div className="flex items-center gap-2 text-xs text-teal-400">
                <ShieldCheck size={16} />
                <span>Verified Institutional Records</span>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-3">Placement Records</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/stats" className="hover:text-white transition">Placement Analytics & Trends</Link></li>
                <li><Link to="/placed-students" className="hover:text-white transition">Verified Placed Students</Link></li>
                <li><Link to="/companies" className="hover:text-white transition">Recruiting Companies</Link></li>
                <li><Link to="/hall-of-fame" className="hover:text-white transition">Hall of Fame Achievements</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-3">Portals</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/login" className="hover:text-white transition">Student Login</Link></li>
                <li><Link to="/register" className="hover:text-white transition">Student Registration</Link></li>
                <li><Link to="/login" className="hover:text-white transition">TPO Administration Login</Link></li>
                <li><Link to="/announcements" className="hover:text-white transition">Notices & Bulletins</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white tracking-wider uppercase mb-3">TPO Contact</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Training & Placement Cell<br />
                Administrative Block, Level 3<br />
                Email: placement@college.edu<br />
                Phone: +91 (020) 2590-8800
              </p>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-navy-900 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p>© {new Date().getFullYear()} Hire Hub. All rights reserved.</p>
            <p className="text-slate-400">Designed for College Placement & Career Management</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
