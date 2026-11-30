import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Briefcase, Trophy, TrendingUp, Award, Clock, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import api from '../../lib/api';
import { getStatusColor } from '../../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, } from 'recharts';
const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];
export default function TPODashboard() {
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [recentApps, setRecentApps] = useState([]);
    const [topRecruiters, setTopRecruiters] = useState([]);
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [overviewRes, appsRes, recruitersRes] = await Promise.all([
                    api.get('/analytics/overview'),
                    api.get('/applications?limit=5'),
                    api.get('/analytics/top-recruiters'),
                ]);
                setOverview(overviewRes.data.data);
                setRecentApps(appsRes.data.data);
                setTopRecruiters(recruitersRes.data.data.slice(0, 5));
            }
            catch (err) {
                console.error(err);
            }
            finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);
    if (loading) {
        return (<div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"/>
      </div>);
    }
    const statCards = [
        { label: 'Total Students', value: overview?.totalStudents || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', link: '/tpo/students' },
        { label: 'Students Placed', value: overview?.placedStudents || 0, icon: Trophy, color: 'text-green-600', bg: 'bg-green-50', link: '/tpo/placements' },
        { label: 'Job Opportunities', value: overview?.totalJobs || 0, icon: Briefcase, color: 'text-purple-600', bg: 'bg-purple-50', link: '/tpo/jobs' },
        { label: 'Companies', value: overview?.totalCompanies || 0, icon: Building2, color: 'text-orange-600', bg: 'bg-orange-50', link: '/tpo/companies' },
        { label: 'Applications', value: overview?.totalApplications || 0, icon: Award, color: 'text-cyan-600', bg: 'bg-cyan-50', link: '/tpo/applications' },
        { label: 'Pending Achievements', value: overview?.pendingAchievements || 0, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', link: '/tpo/achievements' },
        { label: 'Pending Off-Campus', value: overview?.pendingPlacements || 0, icon: TrendingUp, color: 'text-rose-600', bg: 'bg-rose-50', link: '/tpo/placements' },
        { label: 'Pending Reviews', value: overview?.pendingReviews || 0, icon: Star, color: 'text-indigo-600', bg: 'bg-indigo-50', link: '/tpo/reviews' },
    ];
    const monthlyData = overview?.monthlyPlacements?.map((m) => ({
        month: `${m._id.month}/${m._id.year}`,
        placements: m.count,
        avgPackage: m.avgPackage?.toFixed(1),
    })) || [];
    const appStatusData = overview?.applicationsByStatus?.map((s) => ({
        name: s._id.replace('_', ' '),
        value: s.count,
    })) || [];
    return (<div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">TPO Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back! Here's what's happening in your placement office.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat) => {
            const Icon = stat.icon;
            return (<Link key={stat.label} to={stat.link}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center mb-3`}>
                  <Icon className={stat.color} size={20}/>
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
              </CardContent>
            </Card>
            </Link>);
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Placement Trend */}
        <Card className="lg:col-span-2 border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Placement Trend (Monthly)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorPlacements" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                <XAxis dataKey="month" tick={{ fontSize: 11 }}/>
                <YAxis tick={{ fontSize: 11 }}/>
                <Tooltip />
                <Area type="monotone" dataKey="placements" stroke="#8b5cf6" fill="url(#colorPlacements)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Application Status Pie */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Applications by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={appStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {appStatusData.map((_, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]}/>))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]}/>
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1 mt-2">
              {appStatusData.slice(0, 4).map((item, i) => (<div key={item.name} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}/>
                  <span className="text-xs text-gray-600 capitalize truncate">{item.name}</span>
                </div>))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Recent Applications</CardTitle>
            <Link to="/tpo/applications" className="text-xs text-purple-600 hover:text-purple-700">View all →</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentApps.length === 0 ? (<p className="text-sm text-gray-500 text-center py-4">No applications yet</p>) : (recentApps.map((app) => (<div key={app._id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-xs font-bold text-purple-700">
                      {app.student?.user?.name?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{app.student?.user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{app.job?.title} · {app.company?.name}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(app.status)}`}>
                      {app.status.replace('_', ' ')}
                    </span>
                  </div>)))}
            </div>
          </CardContent>
        </Card>

        {/* Top Recruiters */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Top Recruiters</CardTitle>
            <Link to="/tpo/companies" className="text-xs text-purple-600 hover:text-purple-700">View all →</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topRecruiters.length === 0 ? (<p className="text-sm text-gray-500 text-center py-4">No placement data yet</p>) : (topRecruiters.map((r, i) => (<div key={r._id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                    <span className="text-sm font-bold text-gray-400 w-5">#{i + 1}</span>
                    <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                      {r.company?.logo ? (<img src={r.company.logo} alt={r.company?.name} className="w-full h-full object-contain"/>) : (<Building2 size={16} className="text-gray-400"/>)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{r.company?.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{r.hiredCount} hired · Avg {r.avgPackage?.toFixed(1)} LPA</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">{r.hiredCount}</Badge>
                  </div>)))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);
}
