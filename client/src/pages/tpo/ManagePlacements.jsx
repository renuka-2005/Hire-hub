import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Trash2, FileText } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import api from '../../lib/api';
import { formatDate, getInitials } from '../../lib/utils';

export default function ManagePlacements() {
  const [placements, setPlacements] = useState([]);
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('on-campus');
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [selectedPlacement, setSelectedPlacement] = useState(null);
  const [verifyData, setVerifyData] = useState({ isVerified: true, rejectionReason: '' });
  const [verifying, setVerifying] = useState(false);
  const [showAddOnCampus, setShowAddOnCampus] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: '100',
        type: activeTab,
        ...(verifiedFilter && { isVerified: verifiedFilter }),
      });
      const { data } = await api.get(`/placements?${params}`);
      setPlacements(data.data || []);
    } catch {
      toast.error('Failed to load placements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
  }, [activeTab, verifiedFilter]);

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [studRes, compRes] = await Promise.all([
          api.get('/students?limit=200'),
          api.get('/companies?limit=100'),
        ]);
        setStudents(studRes.data.data || []);
        setCompanies(compRes.data.data || []);
      } catch {}
    };
    loadDropdowns();
  }, []);

  const addOnCampus = async (formData) => {
    try {
      await api.post('/placements/on-campus', formData);
      toast.success('Verified on-campus placement published!');
      setShowAddOnCampus(false);
      reset();
      if (activeTab === 'on-campus') fetchPlacements();
      else setActiveTab('on-campus');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add placement');
    }
  };

  const verify = async () => {
    setVerifying(true);
    try {
      await api.patch(`/placements/${selectedPlacement._id}/verify`, verifyData);
      toast.success(verifyData.isVerified ? 'Placement verified & published!' : 'Placement rejected');
      setSelectedPlacement(null);
      fetchPlacements();
    } catch {
      toast.error('Failed to verify');
    } finally {
      setVerifying(false);
    }
  };

  const deletePlacement = async (id) => {
    if (!confirm('Delete this placement record?')) return;
    try {
      await api.delete(`/placements/${id}`);
      toast.success('Deleted');
      fetchPlacements();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const renderTable = () => (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-0">
        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  {['Student', 'Company', 'Designation', 'Package', 'Joining Date', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {placements.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-12 text-gray-500">No {activeTab} placement records</td></tr>
                ) : placements.map((p) => (
                  <tr key={p._id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={p.student?.user?.avatar} />
                          <AvatarFallback className="text-xs bg-green-100 text-green-700">{p.student?.user?.name ? getInitials(p.student.user.name) : '?'}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{p.student?.user?.name}</p>
                          <p className="text-xs text-gray-500">{p.student?.department}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">{p.company?.name || p.companyName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{p.jobTitle}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-700">{p.package} LPA</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{p.joiningDate ? formatDate(p.joiningDate) : '-'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.isVerified ? 'success' : p.rejectionReason ? 'destructive' : 'warning'} className="text-xs">
                        {p.isVerified ? 'Verified' : p.rejectionReason ? 'Rejected' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 items-center">
                        {!p.isVerified && (
                          <button onClick={() => { setSelectedPlacement(p); setVerifyData({ isVerified: true, rejectionReason: '' }); }} className="text-xs px-3 py-1 bg-green-50 text-green-700 rounded-md hover:bg-green-100">Review</button>
                        )}
                        {p.offerLetterUrl && (
                          <a href={p.offerLetterUrl} target="_blank" rel="noopener noreferrer" className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100">Proof</a>
                        )}
                        <button onClick={() => deletePlacement(p._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500"><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Placement Records</h1>
          <p className="text-sm text-gray-500">Manage on-campus records and verify off-campus placement submissions</p>
        </div>
        <Button onClick={() => setShowAddOnCampus(true)} className="flex items-center gap-2">
          <Plus size={16} /> Add On-Campus Placement
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <TabsList>
            <TabsTrigger value="on-campus">On-Campus Placements</TabsTrigger>
            <TabsTrigger value="off-campus">Off-Campus Placements</TabsTrigger>
          </TabsList>
          {activeTab === 'off-campus' && (
            <select value={verifiedFilter} onChange={(e) => setVerifiedFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="">All Submissions</option>
              <option value="false">Pending Verification</option>
              <option value="true">Verified</option>
            </select>
          )}
        </div>
        <TabsContent value="on-campus">{renderTable()}</TabsContent>
        <TabsContent value="off-campus">{renderTable()}</TabsContent>
      </Tabs>

      {/* Add On-Campus Placement Dialog */}
      <Dialog open={showAddOnCampus} onOpenChange={setShowAddOnCampus}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Publish Verified On-Campus Placement</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(addOnCampus)} className="space-y-4">
            <div>
              <Label>Student *</Label>
              <select {...register('studentId', { required: true })} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Select student</option>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.user?.name} ({s.rollNumber || s.department || 'Student'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Company *</Label>
              <select {...register('companyId', { required: true })} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Select company</option>
                {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Designation *</Label>
                <Input {...register('jobTitle', { required: true })} placeholder="Software Engineer" className="mt-1" />
              </div>
              <div>
                <Label>Package (LPA) *</Label>
                <Input type="number" step="0.1" {...register('package', { required: true })} placeholder="10.5" className="mt-1" />
              </div>
              <div>
                <Label>Joining Date</Label>
                <Input type="date" {...register('joiningDate')} className="mt-1" />
              </div>
              <div>
                <Label>Location</Label>
                <Input {...register('location')} placeholder="Bangalore" className="mt-1" />
              </div>
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea {...register('notes')} rows={2} className="mt-1" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddOnCampus(false)}>Cancel</Button>
              <Button type="submit">Publish Record</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Verify Off-Campus Dialog */}
      <Dialog open={!!selectedPlacement} onOpenChange={(o) => !o && setSelectedPlacement(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Verify Off-Campus Placement</DialogTitle></DialogHeader>
          {selectedPlacement && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg text-sm space-y-1">
                <p><span className="text-gray-500">Student:</span> <strong>{selectedPlacement.student?.user?.name}</strong></p>
                <p><span className="text-gray-500">Company:</span> <strong>{selectedPlacement.company?.name || selectedPlacement.companyName}</strong></p>
                <p><span className="text-gray-500">Designation:</span> {selectedPlacement.jobTitle}</p>
                <p><span className="text-gray-500">Package:</span> <strong className="text-green-700">{selectedPlacement.package} LPA</strong></p>
                {selectedPlacement.joiningDate && <p><span className="text-gray-500">Joining Date:</span> {formatDate(selectedPlacement.joiningDate)}</p>}
              </div>
              {selectedPlacement.offerLetterUrl && (
                <a href={selectedPlacement.offerLetterUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                  <FileText size={14} /> View Offer Letter / Proof
                </a>
              )}
              <div>
                <Label>Decision</Label>
                <div className="flex gap-3 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={verifyData.isVerified} onChange={() => setVerifyData((d) => ({ ...d, isVerified: true }))} />
                    <span className="text-sm text-green-700 font-medium">Approve & Publish</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={!verifyData.isVerified} onChange={() => setVerifyData((d) => ({ ...d, isVerified: false }))} />
                    <span className="text-sm text-red-700 font-medium">Reject</span>
                  </label>
                </div>
              </div>
              {!verifyData.isVerified && (
                <div>
                  <Label>Rejection Reason</Label>
                  <Textarea value={verifyData.rejectionReason} onChange={(e) => setVerifyData((d) => ({ ...d, rejectionReason: e.target.value }))} placeholder="Reason for rejection..." className="mt-1" />
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedPlacement(null)}>Cancel</Button>
            <Button onClick={verify} disabled={verifying} className={verifyData.isVerified ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}>
              {verifying ? 'Processing...' : verifyData.isVerified ? 'Approve Placement' : 'Reject Placement'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
