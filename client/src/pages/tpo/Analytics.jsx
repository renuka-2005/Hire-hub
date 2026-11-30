import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import api from '../../lib/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend,
} from 'recharts';

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899'];

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [deptStats, setDeptStats] = useState([]);
  const [topRecruiters, setTopRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [overviewRes, deptRes, recruitersRes] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/departments'),
          api.get('/analytics/top-recruiters'),
        ]);
        setOverview(overviewRes.data.data);
        setDeptStats(deptRes.data.data);
        setTopRecruiters(recruitersRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>;
  }

  const deptChartData = deptStats.map((d) => ({
    name: d._id || 'Unknown',
    total: d.total,
    placed: d.placed,
    unplaced: d.total - d.placed,
  }));

  const yearlyData = overview?.yearlyPlacements?.map((y) => ({
    year: String(y._id),
    total: y.count,
    onCampus: y.onCampus,
    offCampus: y.offCampus,
    avgPackage: Number((y.avgPackage || 0).toFixed(1)),
  })) || [];

  const appStatusData = overview?.applicationsByStatus?.map((s) => ({
    name: s._id.replace(/_/g, ' '),
    value: s.count,
  })) || [];

  const recruiterData = topRecruiters.slice(0, 10).map((r) => ({
    name: r.company?.name || 'Off-Campus / Other',
    hired: r.hiredCount,
    avgPackage: Number((r.avgPackage || 0).toFixed(1)),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Placement Analytics</h1>
        <p className="text-sm text-gray-500">Live statistics computed directly from verified placement database records</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: overview?.totalStudents || 0, sub: 'Registered students', color: 'text-gray-900' },
          { label: 'Total Placed Students', value: overview?.placedStudents || 0, sub: `${overview?.unplacedStudents || 0} seeking`, color: 'text-green-600' },
          { label: 'Placement Percentage', value: `${overview?.placementRate || 0}%`, sub: 'Overall placement rate', color: 'text-blue-600' },
          { label: 'Highest Package', value: `${overview?.packageStats?.max || 0} LPA`, sub: 'Peak verified offer', color: 'text-purple-600' },
          { label: 'Average Package', value: `${overview?.packageStats?.avg || 0} LPA`, sub: 'Mean CTC', color: 'text-indigo-600' },
          { label: 'Median Package', value: `${overview?.packageStats?.median || 0} LPA`, sub: '50th percentile CTC', color: 'text-cyan-600' },
          { label: 'On-Campus Placements', value: overview?.onCampusCount || 0, sub: 'College placement drives', color: 'text-emerald-600' },
          { label: 'Off-Campus Placements', value: overview?.offCampusCount || 0, sub: 'Verified off-campus offers', color: 'text-orange-600' },
        ].map((card) => (
          <Card key={card.label} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
              <p className="text-xs font-medium text-gray-700 mt-1">{card.label}</p>
              <p className="text-xs text-gray-500">{card.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Department-wise Placement Statistics</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={deptChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={110} />
                <Tooltip />
                <Legend />
                <Bar dataKey="placed" fill="#10b981" name="Placed" radius={[0, 4, 4, 0]} />
                <Bar dataKey="unplaced" fill="#e5e7eb" name="Unplaced" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Year-wise Placement Trends</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={yearlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="onCampus" stackId="a" fill="#8b5cf6" name="On-Campus" />
                <Bar dataKey="offCampus" stackId="a" fill="#f59e0b" name="Off-Campus" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Company-wise Placement Statistics</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={recruiterData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-25} textAnchor="end" height={55} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="hired" fill="#3b82f6" name="Students Placed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold">Application Pipeline Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={appStatusData} cx="50%" cy="50%" outerRadius={90} paddingAngle={3} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {appStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
