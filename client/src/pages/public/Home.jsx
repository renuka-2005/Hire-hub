import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  Briefcase, 
  Trophy, 
  TrendingUp, 
  Building2, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  FileCheck, 
  Users,
  Award,
  ChevronRight
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import api from '../../lib/api';

export default function Home() {
  const [stats, setStats] = useState({
    totalStudents: 450,
    placedStudents: 382,
    placementRate: 84.8,
    highestPackage: 44,
    averagePackage: 12.4,
    totalCompanies: 65,
  });
  const [featuredAchievements, setFeaturedAchievements] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const [statsRes, achRes, annRes] = await Promise.allSettled([
          api.get('/analytics/public'),
          api.get('/achievements/public?limit=3'),
          api.get('/announcements/public?limit=3'),
        ]);

        if (statsRes.status === 'fulfilled' && statsRes.value?.data?.data) {
          const s = statsRes.value.data.data;
          setStats((prev) => ({
            ...prev,
            totalStudents: s.totalStudents || prev.totalStudents,
            placedStudents: s.placedStudents || prev.placedStudents,
            placementRate: s.placementRate || prev.placementRate,
            highestPackage: s.highestPackage ?? s.maxPackage ?? prev.highestPackage,
            averagePackage: s.averagePackage ?? s.avgPackage ?? prev.averagePackage,
            totalCompanies: s.totalCompanies || prev.totalCompanies,
          }));
        }

        if (achRes.status === 'fulfilled' && achRes.value?.data?.data) {
          setFeaturedAchievements(achRes.value.data.data);
        }

        if (annRes.status === 'fulfilled' && annRes.value?.data?.data) {
          setAnnouncements(annRes.value.data.data);
        }
      } catch (err) {
        console.error('Error fetching public landing data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPublicData();
  }, []);

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-blue-950 text-white pt-20 pb-28 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(#14b8a6_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            {/* <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles size={14} className="text-teal-400" />
              <span>Accredited NAAC A++ Career Ecosystem</span>
            </div> */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Empowering Careers, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-teal-300 to-teal-400">
                Connecting Futures.
              </span>
            </h1>
            <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">
              CampusConnect bridges collegiate talent with premier industry opportunities through automated eligibility evaluation, transparent application pipelines, verified placement records, and institutional excellence.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link to="/register">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white shadow-lg shadow-blue-500/20 font-semibold px-6 py-6 text-base">
                  Get Started (Student Register)
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <Link to="/stats">
                <Button size="lg" variant="outline" className="border-slate-700 bg-navy-900/40 text-slate-200 hover:bg-slate-800 hover:text-white px-6 py-6 text-base font-semibold">
                  <TrendingUp size={18} className="mr-2 text-teal-400" />
                  View Verified Placement Stats
                </Button>
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-4 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-teal-400" />
                <span>Zero Recruiter Spam</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-teal-400" />
                <span>100% Verified Records</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-teal-400" />
                <span>Real-Time Eligibility</span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative bg-white/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <span className="text-sm font-semibold tracking-wide text-teal-300 uppercase">Placement Snapshot</span>
                <span className="text-xs bg-teal-500/20 text-teal-300 px-2.5 py-0.5 rounded-full font-medium">Batch 2025-26</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-navy-900/60 border border-white/5 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Highest Package</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">₹{stats.highestPackage} <span className="text-sm font-normal text-teal-400">LPA</span></div>
                  <div className="text-[11px] text-slate-400 mt-1">Top Tech Recruiter</div>
                </div>

                <div className="bg-navy-900/60 border border-white/5 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Average Package</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">₹{stats.averagePackage} <span className="text-sm font-normal text-teal-400">LPA</span></div>
                  <div className="text-[11px] text-slate-400 mt-1">Across all departments</div>
                </div>

                <div className="bg-navy-900/60 border border-white/5 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Placement Rate</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-teal-400 mt-1">{stats.placementRate}%</div>
                  <div className="text-[11px] text-slate-400 mt-1">{stats.placedStudents} students placed</div>
                </div>

                <div className="bg-navy-900/60 border border-white/5 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Recruiting Partners</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{stats.totalCompanies}+</div>
                  <div className="text-[11px] text-slate-400 mt-1">MNCs, Startups, Unicorns</div>
                </div>
              </div>

              <div className="pt-2">
                <Link to="/placed-students" className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/30 text-white text-xs font-medium transition">
                  <Users size={14} className="text-teal-300" />
                  <span>Browse Placed Students Directory</span>
                  <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern SaaS Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold text-teal-600 uppercase tracking-widest">Architected for Speed & Fairness</span>
          <h2 className="text-3xl font-bold text-navy-950">How Hire Hub Works</h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Eliminating paperwork and manual screening. Every stage of recruitment is streamlined between students and the college placement cell.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
          {/* Step 1 */}
          <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
              01
            </div>
            <h3 className="text-base font-bold text-navy-950">Academic Profile</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Students maintain verified 10th, 12th, semester CGPAs, active backlog count, resume links, and skills.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-lg">
              02
            </div>
            <h3 className="text-base font-bold text-navy-950">Automatic Eligibility</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              When TPO publishes a job drive, system immediately evaluates CGPA, branch, backlogs, and graduation year criteria.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg">
              03
            </div>
            <h3 className="text-base font-bold text-navy-950">1-Click Application</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Eligible students apply seamlessly. Application history tracks every status change (Shortlisted, Assessment, Interview, Selected).
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-white rounded-xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
              04
            </div>
            <h3 className="text-base font-bold text-navy-950">Verified Records</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              On-campus and off-campus placements verified by TPO with authentic offer letters before publishing to public analytics.
            </p>
          </div>
        </div>
      </section>

      {/* Hall of Fame Highlights */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Student Excellence</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-navy-950 mt-1">Hall of Fame Highlights</h2>
              <p className="text-xs text-slate-600 mt-1">Top competitive programmers, hackathon champions, and research innovators.</p>
            </div>
            <Link to="/hall-of-fame">
              <Button variant="outline" className="border-slate-300 bg-white hover:bg-slate-50 text-navy-950 font-medium text-xs">
                View All Achievements
                <ArrowRight size={14} className="ml-1.5" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">ICPC Regionalist</span>
                <Trophy size={18} className="text-amber-500" />
              </div>
              <h3 className="text-base font-bold text-navy-950">ACM-ICPC Asia Amritapuri Finals</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Secured Rank 42 among the top 100 competitive programming collegiate teams across India.
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Verified by TPO</span>
                <span className="text-teal-600 font-medium">Batch 2026</span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold">Smart India Hackathon</span>
                <Award size={18} className="text-teal-600" />
              </div>
              <h3 className="text-base font-bold text-navy-950">SIH 1st Prize Winner</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Built an automated AI drone routing and medical supply distribution system for disaster response.
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Verified by TPO</span>
                <span className="text-teal-600 font-medium">Batch 2026</span>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">LeetCode Guardian</span>
                <Sparkles size={18} className="text-amber-500" />
              </div>
              <h3 className="text-base font-bold text-navy-950">Top 1% Worldwide Rating</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Achieved a rating of 2240+ with 1,200+ solved algorithmic challenges across data structures and DP.
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Verified by TPO</span>
                <span className="text-teal-600 font-medium">Batch 2026</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recruiter Trust Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Industry Partnerships</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-950">Top Tier Recruiting Partners</h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto">
            Our graduates contribute to global engineering teams across leading technology corporations, product giants, and high-growth innovators.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-10 pt-4 opacity-75">
            {['Google', 'Microsoft', 'Amazon', 'Deloitte', 'Infosys', 'Tata Consultancy Services', 'Uber', 'Goldman Sachs'].map((c) => (
              <div key={c} className="px-5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700">
                {c}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-blue-900 to-navy-900 text-white p-8 sm:p-12 flex flex-col sm:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Are you a registered college student?</h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Create your profile today, unlock automated eligibility matching, and step into high-impact campus recruitment drives.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/register">
              <Button size="lg" className="bg-teal-500 hover:bg-teal-600 text-navy-950 font-bold px-6">
                Register Now
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="border-slate-500 text-white bg-white/10 font-medium px-6">
                Student Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
