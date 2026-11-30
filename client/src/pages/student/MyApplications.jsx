import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FileText, Building2, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import api from '../../lib/api';
import { formatDate, formatDateTime, getStatusColor } from '../../lib/utils';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications/my');
      setApplications(data.data);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const withdraw = async (id) => {
    if (!confirm('Withdraw this application?')) return;
    try {
      await api.patch(`/applications/${id}/withdraw`);
      toast.success('Application withdrawn');
      fetchApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot withdraw');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>
        <p className="text-sm text-gray-500">Track the status and complete history of your job applications</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : applications.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="text-center py-16 text-gray-500">
            <FileText size={40} className="mx-auto mb-3 text-gray-300" />
            <p>You haven't applied to any jobs yet.</p>
            <Link to="/student/jobs"><Button className="mt-4">Browse Opportunities</Button></Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const isExpanded = expandedId === app._id;
            const canWithdraw = ['applied', 'under_review', 'shortlisted', 'assessment_scheduled'].includes(app.status);
            return (
              <Card key={app._id} className="border-0 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
                        {app.company?.logo ? (
                          <img src={app.company.logo} alt="" className="w-full h-full object-contain p-1" />
                        ) : (
                          <Building2 size={20} className="text-gray-400" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{app.job?.title}</h3>
                        <p className="text-sm text-gray-500">{app.company?.name}</p>
                        <p className="text-xs text-gray-400 mt-1">Applied on {formatDate(app.appliedAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs px-3 py-1 rounded-full font-medium capitalize ${getStatusColor(app.status)}`}>
                        {app.status.replace(/_/g, ' ')}
                      </span>
                      {canWithdraw && (
                        <Button size="sm" variant="outline" onClick={() => withdraw(app._id)} className="text-red-600 border-red-200 hover:bg-red-50">
                          Withdraw
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setExpandedId(isExpanded ? null : app._id)}
                        className="text-xs text-gray-600 flex items-center gap-1"
                      >
                        History {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </Button>
                    </div>
                  </div>

                  {app.status === 'interview_scheduled' && app.interviewScheduledAt && (
                    <div className="mt-4 p-3 bg-indigo-50 rounded-lg text-sm text-indigo-900 flex items-center gap-3 flex-wrap">
                      <Calendar size={16} />
                      <span>Interview scheduled for <strong>{new Date(app.interviewScheduledAt).toLocaleString()}</strong></span>
                      {app.interviewMode && <Badge variant="info" className="capitalize">{app.interviewMode}</Badge>}
                      {app.interviewVenue && <span>Venue: {app.interviewVenue}</span>}
                    </div>
                  )}

                  {app.status === 'selected' && app.offeredPackage && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg text-sm text-green-800 font-medium">
                      🎉 Congratulations! Package offered: {app.offeredPackage} LPA
                    </div>
                  )}

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Status History</p>
                      {!app.timeline?.length ? (
                        <p className="text-xs text-gray-400">No history entries recorded.</p>
                      ) : (
                        <div className="space-y-2.5">
                          {app.timeline.map((t, i) => (
                            <div key={i} className="flex items-center gap-3 text-xs">
                              <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                              <span className={`px-2 py-0.5 rounded font-medium capitalize ${getStatusColor(t.status)}`}>
                                {t.status.replace(/_/g, ' ')}
                              </span>
                              {t.note && <span className="text-gray-600">— {t.note}</span>}
                              <span className="text-gray-400 ml-auto">{formatDateTime(t.updatedAt)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
