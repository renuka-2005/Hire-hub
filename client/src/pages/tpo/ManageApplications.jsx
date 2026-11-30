import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import api from '../../lib/api';
import { formatDate, getStatusColor, getInitials } from '../../lib/utils';
const statuses = ['applied', 'under_review', 'shortlisted', 'assessment_scheduled', 'interview_scheduled', 'selected', 'rejected', 'withdrawn'];
export default function ManageApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({});
    const [selectedApp, setSelectedApp] = useState(null);
    const [updateData, setUpdateData] = useState({
        status: '', note: '', offeredPackage: '', joiningDate: '',
        interviewScheduledAt: '', interviewVenue: '', interviewMode: '',
    });
    const [updating, setUpdating] = useState(false);
    const fetchApplications = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page: page.toString(), limit: '20', ...(statusFilter && { status: statusFilter }) });
            const { data } = await api.get(`/applications?${params}`);
            setApplications(data.data);
            setPagination(data.pagination);
        }
        catch {
            toast.error('Failed to load applications');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchApplications();
    }, [page, statusFilter]);
    const openDetail = (app) => {
        setSelectedApp(app);
        setUpdateData({
            status: app.status,
            note: '',
            offeredPackage: app.offeredPackage || '',
            joiningDate: '',
            interviewScheduledAt: '',
            interviewVenue: '',
            interviewMode: 'online',
        });
    };
    const updateStatus = async () => {
        if (!updateData.status) {
            toast.error('Select a status');
            return;
        }
        setUpdating(true);
        try {
            await api.patch(`/applications/${selectedApp._id}/status`, updateData);
            toast.success('Application updated. Student notified!');
            setSelectedApp(null);
            fetchApplications();
        }
        catch (err) {
            toast.error(err.response?.data?.message || 'Failed to update');
        }
        finally {
            setUpdating(false);
        }
    };
    const shortlist = async (appId) => {
        try {
            await api.patch(`/applications/${appId}/shortlist`, { note: 'Shortlisted by TPO' });
            toast.success('Student shortlisted');
            fetchApplications();
        }
        catch {
            toast.error('Failed to shortlist');
        }
    };
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Applications</h1>
          <p className="text-sm text-gray-500">Total: {pagination.total || 0}</p>
        </div>
      </div>

      <div className="flex gap-3">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All Status</option>
          {statuses.map((s) => <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>)}
        </select>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {loading ? (<div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"/></div>) : (<div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Student</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Job</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Company</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Applied On</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.length === 0 ? (<tr><td colSpan={6} className="text-center py-12 text-gray-500">No applications found</td></tr>) : applications.map((app) => (<tr key={app._id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarImage src={app.student?.user?.avatar}/>
                            <AvatarFallback className="text-xs bg-purple-100 text-purple-700">
                              {app.student?.user?.name ? getInitials(app.student.user.name) : '?'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{app.student?.user?.name}</p>
                            <p className="text-xs text-gray-500">{app.student?.department}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">{app.job?.title}</td>
                      <td className="px-4 py-3 text-sm">{app.company?.name}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{formatDate(app.appliedAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(app.status)}`}>{app.status.replace(/_/g, ' ')}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => openDetail(app)} className="text-xs px-3 py-1.5 bg-purple-50 text-purple-700 rounded-md hover:bg-purple-100 transition-colors">Manage</button>
                          {!app.isShortlisted && app.status === 'applied' && (<button onClick={() => shortlist(app._id)} className="text-xs px-3 py-1.5 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100">Shortlist</button>)}
                        </div>
                      </td>
                    </tr>))}
                </tbody>
              </table>
            </div>)}
          {pagination.pages > 1 && (<div className="flex justify-between items-center px-4 py-3 border-t">
              <p className="text-sm text-gray-500">Page {page} of {pagination.pages}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <Button size="sm" variant="outline" disabled={page === pagination.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>)}
        </CardContent>
      </Card>

      <Dialog open={!!selectedApp} onOpenChange={(o) => !o && setSelectedApp(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Manage Application</DialogTitle></DialogHeader>
          {selectedApp && (<div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg text-sm">
                <p className="font-medium">{selectedApp.student?.user?.name}</p>
                <p className="text-gray-500">{selectedApp.job?.title} at {selectedApp.company?.name}</p>
              </div>

              {selectedApp.timeline?.length > 0 && (<div>
                  <Label className="text-xs text-gray-500 uppercase tracking-wider">History</Label>
                  <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                    {selectedApp.timeline.map((t, i) => (<div key={i} className="flex items-center gap-2 text-xs">
                        <div className="w-2 h-2 rounded-full bg-purple-400 flex-shrink-0"/>
                        <span className={`font-medium ${getStatusColor(t.status)} px-1.5 py-0.5 rounded`}>{t.status.replace(/_/g, ' ')}</span>
                        {t.note && <span className="text-gray-500">— {t.note}</span>}
                        <span className="text-gray-400 ml-auto">{formatDate(t.updatedAt)}</span>
                      </div>))}
                  </div>
                </div>)}

              <div className="space-y-3">
                <div>
                  <Label>Update Status</Label>
                  <select value={updateData.status} onChange={(e) => setUpdateData((d) => ({ ...d, status: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                    {statuses.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Note (Optional)</Label>
                  <Textarea value={updateData.note} onChange={(e) => setUpdateData((d) => ({ ...d, note: e.target.value }))} placeholder="Add a note..." rows={2} className="mt-1"/>
                </div>
                {updateData.status === 'selected' && (<div>
                    <Label>Offered Package (LPA)</Label>
                    <Input type="number" step="0.1" value={updateData.offeredPackage} onChange={(e) => setUpdateData((d) => ({ ...d, offeredPackage: e.target.value }))} placeholder="e.g. 8.5" className="mt-1"/>
                  </div>)}
                {updateData.status === 'interview_scheduled' && (<>
                    <div>
                      <Label>Interview Date & Time</Label>
                      <Input type="datetime-local" value={updateData.interviewScheduledAt} onChange={(e) => setUpdateData((d) => ({ ...d, interviewScheduledAt: e.target.value }))} className="mt-1"/>
                    </div>
                    <div>
                      <Label>Venue / Link</Label>
                      <Input value={updateData.interviewVenue} onChange={(e) => setUpdateData((d) => ({ ...d, interviewVenue: e.target.value }))} placeholder="Zoom link or location" className="mt-1"/>
                    </div>
                    <div>
                      <Label>Mode</Label>
                      <select value={updateData.interviewMode} onChange={(e) => setUpdateData((d) => ({ ...d, interviewMode: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                        <option value="online">Online</option>
                        <option value="offline">Offline</option>
                        <option value="hybrid">Hybrid</option>
                      </select>
                    </div>
                  </>)}
              </div>
            </div>)}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedApp(null)}>Cancel</Button>
            <Button onClick={updateStatus} disabled={updating}>
              {updating ? 'Updating...' : 'Update Application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>);
}
