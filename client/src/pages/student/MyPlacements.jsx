import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Trophy, Plus, FileText } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function MyPlacements() {
  const [myPlacements, setMyPlacements] = useState([]);
  const [onCampusPublic, setOnCampusPublic] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [offerFile, setOfferFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const [myRes, onRes] = await Promise.all([
        api.get('/placements/my'),
        api.get('/placements/verified?type=on-campus&limit=50'),
      ]);
      setMyPlacements(myRes.data.data || []);
      setOnCampusPublic(onRes.data.data || []);
    } catch {
      toast.error('Failed to load placements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
  }, []);

  const onSubmit = async (formData) => {
    if (!offerFile) {
      toast.error('Please upload your offer letter or supporting proof');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.keys(formData).forEach((k) => {
        if (formData[k]) fd.append(k, formData[k]);
      });
      fd.append('offerLetter', offerFile);
      await api.post('/placements', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Off-campus placement submitted for TPO verification!');
      setShowForm(false);
      reset();
      setOfferFile(null);
      fetchPlacements();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const offCampusMine = myPlacements.filter((p) => p.type === 'off-campus');
  const onCampusMine = myPlacements.filter((p) => p.type === 'on-campus');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Placement Records</h1>
          <p className="text-sm text-gray-500">View verified on-campus placements or submit off-campus offers</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus size={16} /> Submit Off-Campus Placement
        </Button>
      </div>

      <Tabs defaultValue="on-campus">
        <TabsList>
          <TabsTrigger value="on-campus">On-Campus Placements</TabsTrigger>
          <TabsTrigger value="off-campus">Off-Campus Placements</TabsTrigger>
        </TabsList>

        <TabsContent value="on-campus" className="mt-4 space-y-4">
          {onCampusMine.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-700">Your On-Campus Offers</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {onCampusMine.map((p) => (
                  <Card key={p._id} className="border-0 shadow-sm ring-1 ring-green-200">
                    <CardContent className="p-5 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{p.company?.name || p.companyName}</h3>
                          <p className="text-sm text-gray-600">{p.jobTitle}</p>
                        </div>
                        <Badge variant="success">Verified</Badge>
                      </div>
                      <div className="flex gap-4 text-sm">
                        <span className="font-bold text-green-700">{p.package} LPA</span>
                        {p.joiningDate && <span className="text-gray-500">Joining: {formatDate(p.joiningDate)}</span>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <h2 className="text-sm font-semibold text-gray-700">Verified Campus Drive Selections</h2>
          {loading ? (
            <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>
          ) : onCampusPublic.length === 0 ? (
            <Card className="border-0 shadow-sm"><CardContent className="text-center py-12 text-gray-500"><Trophy size={36} className="mx-auto mb-2 text-gray-300" /><p>No verified on-campus records yet.</p></CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {onCampusPublic.map((p) => (
                <Card key={p._id} className="border-0 shadow-sm">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-gray-900">{p.student?.user?.name}</span>
                      <Badge variant="success" className="text-xs">On-Campus</Badge>
                    </div>
                    <p className="text-xs text-gray-500">{p.student?.department} · Batch {p.student?.batch || p.batch}</p>
                    <p className="text-sm font-medium text-purple-700">{p.company?.name || p.companyName} — {p.jobTitle}</p>
                    <p className="text-sm font-bold text-green-700">{p.package} LPA</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="off-campus" className="mt-4">
          {loading ? (
            <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>
          ) : offCampusMine.length === 0 ? (
            <Card className="border-0 shadow-sm"><CardContent className="text-center py-12 text-gray-500">
              <Trophy size={36} className="mx-auto mb-2 text-gray-300" />
              <p>You haven't submitted any off-campus placement records yet.</p>
            </CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {offCampusMine.map((p) => (
                <Card key={p._id} className="border-0 shadow-sm">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 text-lg">{p.company?.name || p.companyName}</h3>
                        <p className="text-sm text-gray-600">{p.jobTitle}</p>
                      </div>
                      <Badge variant={p.isVerified ? 'success' : p.rejectionReason ? 'destructive' : 'warning'}>
                        {p.isVerified ? 'Verified' : p.rejectionReason ? 'Rejected' : 'Pending Verification'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm flex-wrap">
                      <span className="font-bold text-green-700">{p.package} LPA</span>
                      {p.joiningDate && <span className="text-gray-500">Joining: {formatDate(p.joiningDate)}</span>}
                      {p.location && <span className="text-gray-500">{p.location}</span>}
                    </div>
                    {p.rejectionReason && <p className="text-xs text-red-600">Reason: {p.rejectionReason}</p>}
                    {p.offerLetterUrl && (
                      <a href={p.offerLetterUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
                        <FileText size={12} /> View Offer Letter / Proof
                      </a>
                    )}
                    <p className="text-xs text-gray-400">Submitted on {formatDate(p.createdAt)}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Submit Off-Campus Placement</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label>Company *</Label>
              <Input {...register('companyName', { required: true })} placeholder="e.g. Amazon" className="mt-1" />
            </div>
            <div>
              <Label>Designation *</Label>
              <Input {...register('jobTitle', { required: true })} placeholder="e.g. SDE-1" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Package (LPA) *</Label>
                <Input type="number" step="0.1" {...register('package', { required: true })} placeholder="12.5" className="mt-1" />
              </div>
              <div>
                <Label>Joining Date *</Label>
                <Input type="date" {...register('joiningDate', { required: true })} className="mt-1" />
              </div>
            </div>
            <div>
              <Label>Location</Label>
              <Input {...register('location')} placeholder="Bangalore" className="mt-1" />
            </div>
            <div>
              <Label>Offer Letter / Supporting Proof (PDF/Image) *</Label>
              <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setOfferFile(e.target.files?.[0] || null)} className="mt-1" required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit for Verification'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
