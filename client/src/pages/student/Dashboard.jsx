import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Building2, FileText, Trophy, Bell, ArrowRight, CheckCircle, Sparkles, Clock, Star } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Button } from '../../components/ui/button';
import api from '../../lib/api';
import { formatDate, getStatusColor, calculateDaysLeft, timeAgo } from '../../lib/utils';

export default function StudentDashboard() {
  const [dashData, setDashData] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, annRes] = await Promise.all([
          api.get('/analytics/student-dashboard'),
          api.get('/announcements?limit=3'),
        ]);
        setDashData(dashRes.data.data);
        setAnnouncements(annRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  const profileScore = dashData?.profileCompleteness || 0;

  const statCards = [
    { label: 'Available Opportunities', value: dashData?.availableOpportunities ?? 0, icon: Briefcase, color: 'text-orange-600', bg: 'bg-orange-50', link: '/student/jobs' },
    { label: 'Eligible Opportunities', value: dashData?.eligibleOpportunities ?? 0, icon: Sparkles, color: 'text-purple-600', bg: 'bg-purple-50', link: '/student/jobs' },
    { label: 'Total Applications', value: dashData?.totalApplications ?? 0, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50', link: '/student/applications' },
    { label: 'Shortlisted', value: dashData?.shortlistedApplications ?? 0, icon: Star, color: 'text-indigo-600', bg: 'bg-indigo-50', link: '/student/applications' },
    { label: 'Selected', value: dashData?.selectedApplications ?? 0, icon: Trophy, color: 'text-green-600', bg: 'bg-green-50', link: '/student/applications' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="gradient-bg rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold">Welcome to CampusConnect!</h1>
        <p className="text-purple-200 mt-1 text-sm">Track your eligibility, applications, deadlines, and placement progress.</p>
        {dashData?.isPlaced && (
          <div className="mt-3 inline-flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium">
            <CheckCircle size={16} />
            Congratulations! You are placed
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} to={stat.link}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow h-full">
                <CardContent className="p-4">
                  <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center mb-2`}>
                    <Icon className={stat.color} size={18} />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs text-gray-500">{stat.label}</div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Completion */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Profile Completion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-4">
              <div className="text-4xl font-bold text-purple-600">{profileScore}%</div>
              <div className="text-xs text-gray-500 mt-1">Complete your profile to unlock more drives</div>
            </div>
            <Progress value={profileScore} className="h-3" />
            <div className="mt-4">
              <Link to="/student/profile">
                <Button size="sm" className="w-full" variant={profileScore < 100 ? 'default' : 'outline'}>
                  {profileScore < 100 ? 'Complete Profile' : 'View Profile'}
                </Button>
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {[
                { label: 'Personal Info', done: profileScore >= 20 },
                { label: 'Education', done: profileScore >= 50 },
                { label: 'Skills', done: profileScore >= 65 },
                { label: 'Resume', done: profileScore >= 80 },
                { label: 'Social Links', done: profileScore >= 95 },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${item.done ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                    {item.done ? '✓' : '·'}
                  </div>
                  <span className={item.done ? 'text-green-600' : 'text-gray-500'}>{item.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="lg:col-span-2 border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Clock size={16} className="text-orange-600" />
              Upcoming Deadlines
            </CardTitle>
            <Link to="/student/jobs" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Browse all <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <CardContent>
            {!dashData?.upcomingDeadlines?.length ? (
              <div className="text-center py-8">
                <Briefcase className="mx-auto text-gray-300 mb-2" size={32} />
                <p className="text-sm text-gray-500">No upcoming deadlines right now</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dashData.upcomingDeadlines.map((job) => {
                  const daysLeft = calculateDaysLeft(job.applicationDeadline);
                  return (
                    <Link key={job._id} to={`/student/jobs/${job._id}`} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {job.company?.logo ? (
                          <img src={job.company.logo} alt="" className="w-full h-full object-contain" />
                        ) : (
                          <Building2 size={16} className="text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{job.title}</p>
                        <p className="text-xs text-gray-500 truncate">{job.company?.name} · {formatDate(job.applicationDeadline)}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant={job.isEligible ? 'success' : 'secondary'} className="text-xs">
                          {job.isEligible ? 'Eligible' : 'Ineligible'}
                        </Badge>
                        <Badge variant={daysLeft <= 2 ? 'destructive' : 'warning'} className="text-xs">
                          {daysLeft}d left
                        </Badge>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Applications & Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Recent Applications</CardTitle>
            <Link to="/student/applications" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <CardContent>
            {!dashData?.recentApplications?.length ? (
              <div className="text-center py-8">
                <FileText className="mx-auto text-gray-300 mb-2" size={28} />
                <p className="text-sm text-gray-500">No applications yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dashData.recentApplications.map((app) => (
                  <div key={app._id} className="flex items-center justify-between gap-3 p-3 rounded-lg border">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{app.job?.title}</p>
                      <p className="text-xs text-gray-500 truncate">{app.company?.name}</p>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${getStatusColor(app.status)}`}>
                      {app.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Bell size={16} className="text-blue-600" />
              Recent Notifications
            </CardTitle>
            <Link to="/student/notifications" className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <CardContent>
            {!dashData?.recentNotifications?.length ? (
              <div className="text-center py-8">
                <Bell className="mx-auto text-gray-300 mb-2" size={28} />
                <p className="text-sm text-gray-500">No notifications yet</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {dashData.recentNotifications.map((n) => (
                  <div key={n._id} className={`p-3 rounded-lg border ${!n.isRead ? 'bg-blue-50/50 border-blue-100' : ''}`}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-gray-900 line-clamp-1">{n.title}</p>
                      <span className="text-xs text-gray-400 whitespace-nowrap">{timeAgo(n.createdAt)}</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Announcements */}
      {announcements.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">Latest Announcements</CardTitle>
            <Link to="/student/announcements" className="text-xs text-blue-600">View all →</Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {announcements.map((ann) => (
                <div key={ann._id} className="p-3 rounded-lg border hover:border-blue-200 transition-colors">
                  <div className="flex items-start gap-2 mb-2">
                    <Badge variant="info" className="text-xs">{ann.type}</Badge>
                    {ann.priority === 'high' && <Badge variant="destructive" className="text-xs">Urgent</Badge>}
                  </div>
                  <h4 className="text-sm font-medium text-gray-900 line-clamp-1">{ann.title}</h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{ann.content}</p>
                  <p className="text-xs text-gray-400 mt-2">{formatDate(ann.createdAt)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
