import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Award, Plus, Trash2, ExternalLink, Link2 } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

export const ACHIEVEMENT_CATEGORIES = [
  'ICPC',
  'Codeforces',
  'CodeChef',
  'LeetCode',
  'Hackathons',
  'Smart India Hackathon',
  'Research publications',
  'Open-source contributions',
  'Google Summer of Code',
  'Technical certifications',
  'Entrepreneurship',
];

export default function MyAchievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchAchievements = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/achievements/my');
      setAchievements(data.data);
    } catch {
      toast.error('Failed to load achievements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.keys(formData).forEach((k) => {
        if (formData[k]) fd.append(k, formData[k]);
      });
      if (proofFile) fd.append('proof', proofFile);
      await api.post('/achievements', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Achievement submitted! TPO will verify before publishing to Hall of Fame.');
      setShowForm(false);
      reset();
      setProofFile(null);
      fetchAchievements();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteAch = async (id) => {
    if (!confirm('Delete this achievement?')) return;
    try {
      await api.delete(`/achievements/${id}`);
      toast.success('Deleted');
      fetchAchievements();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Achievements</h1>
          <p className="text-sm text-gray-500">Submit coding, hackathon, research, and certification achievements for Hall of Fame</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus size={16} /> Add Achievement
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : achievements.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="text-center py-16 text-gray-500">
            <Award size={40} className="mx-auto mb-3 text-gray-300" />
            <p>No achievements added yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((ach) => (
            <Card key={ach._id} className="border-0 shadow-sm">
              <CardContent className="p-5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{ach.title}</h3>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium text-purple-700">{ach.category}</span>
                      {ach.competitionName ? ` · ${ach.competitionName}` : ''}
                      {ach.rank ? ` · Rank: ${ach.rank}` : ''}
                    </p>
                  </div>
                  <Badge variant={ach.isVerified ? 'success' : ach.isRejected ? 'destructive' : 'warning'} className="text-xs">
                    {ach.isVerified ? 'Verified' : ach.isRejected ? 'Rejected' : 'Pending'}
                  </Badge>
                </div>
                {ach.description && <p className="text-sm text-gray-600">{ach.description}</p>}
                {ach.rejectionReason && <p className="text-xs text-red-600">Reason: {ach.rejectionReason}</p>}
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-xs text-gray-400">{ach.date ? formatDate(ach.date) : formatDate(ach.createdAt)}</span>
                  <div className="flex items-center gap-3">
                    {ach.verificationLink && (
                      <a href={ach.verificationLink} target="_blank" rel="noopener noreferrer" className="text-xs text-purple-600 hover:underline flex items-center gap-1">
                        <Link2 size={12} /> Verify Link
                      </a>
                    )}
                    {ach.proofUrl && (
                      <a href={ach.proofUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                        <ExternalLink size={12} /> Proof
                      </a>
                    )}
                    <button onClick={() => deleteAch(ach._id)} className="text-red-500 p-1 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Submit Achievement</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label>Achievement Title *</Label>
              <Input {...register('title', { required: true })} placeholder="e.g. Regional Finalist / National Winner" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category *</Label>
                <select {...register('category', { required: true })} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {ACHIEVEMENT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Date</Label>
                <Input type="date" {...register('date')} className="mt-1" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Competition / Event Name</Label>
                <Input {...register('competitionName')} placeholder="e.g. SIH 2026 / ICPC Asia" className="mt-1" />
              </div>
              <div>
                <Label>Rank / Position / Score</Label>
                <Input {...register('rank')} placeholder="e.g. 1st / Top 1% / Knight" className="mt-1" />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea {...register('description')} placeholder="Describe your achievement..." rows={3} className="mt-1" />
            </div>
            <div>
              <Label>Verification Link (Profile / Credential URL)</Label>
              <Input {...register('verificationLink')} placeholder="https://codeforces.com/profile/... or credential URL" className="mt-1" />
            </div>
            <div>
              <Label>Certificate or Proof (PDF/Image)</Label>
              <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setProofFile(e.target.files?.[0] || null)} className="mt-1" />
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
