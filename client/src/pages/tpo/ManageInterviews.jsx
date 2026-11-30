import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MessageSquare, Trash2, ThumbsUp } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

const diffColors = {
  easy: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  hard: 'bg-orange-100 text-orange-700',
  very_hard: 'bg-red-100 text-red-700',
};

export default function ManageInterviews() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState({ isApproved: true, rejectionReason: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchInterviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/interviews?limit=50');
      setInterviews(
        filter === 'pending'
          ? data.data.filter((i) => !i.isApproved && !i.isRejected)
          : filter === 'approved'
          ? data.data.filter((i) => i.isApproved)
          : data.data
      );
    } catch {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, [filter]);

  const moderate = async () => {
    setSubmitting(true);
    try {
      await api.patch(`/interviews/${selected._id}/moderate`, decision);
      toast.success(decision.isApproved ? 'Approved & published!' : 'Rejected');
      setSelected(null);
      fetchInterviews();
    } catch {
      toast.error('Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteInterview = async (id) => {
    if (!confirm('Delete this experience?')) return;
    try {
      await api.delete(`/interviews/${id}`);
      toast.success('Deleted');
      fetchInterviews();
    } catch {
      toast.error('Failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interview Experiences</h1>
          <p className="text-sm text-gray-500">Moderate and manage student-submitted interview experiences</p>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All</option>
          <option value="pending">Pending Moderation</option>
          <option value="approved">Approved</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {interviews.length === 0 ? (
            <Card className="border-0 shadow-sm"><CardContent className="text-center py-16 text-gray-500">
              <MessageSquare size={40} className="mx-auto mb-3 text-gray-300" /><p>No interview experiences found</p>
            </CardContent></Card>
          ) : interviews.map((exp) => (
            <Card key={exp._id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-gray-900">
                        {exp.company?.name || exp.companyName} — {exp.jobRole || 'Role'}
                      </h3>
                      {exp.interviewYear && <Badge variant="outline" className="text-xs">{exp.interviewYear}</Badge>}
                      {exp.difficulty && <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${diffColors[exp.difficulty] || ''}`}>{exp.difficulty.replace('_', ' ')}</span>}
                      {exp.result && <Badge variant={exp.result === 'selected' ? 'success' : exp.result === 'rejected' ? 'destructive' : 'secondary'} className="text-xs capitalize">{exp.result}</Badge>}
                      <Badge variant={exp.isApproved ? 'success' : exp.isRejected ? 'destructive' : 'warning'} className="text-xs ml-auto">
                        {exp.isApproved ? 'Approved' : exp.isRejected ? 'Rejected' : 'Pending'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mb-2">
                      by {exp.isAnonymous ? 'Anonymous' : exp.student?.user?.name} · {exp.rounds?.length || 0} rounds · {exp.technicalQuestions?.length || 0} tech Qs · {exp.hrQuestions?.length || 0} HR Qs · {formatDate(exp.createdAt)}
                    </p>
                    <p className="text-sm text-gray-700 line-clamp-2">{exp.overallExperience}</p>
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                      <ThumbsUp size={12} />
                      <span>{exp.upvotes || 0} upvotes</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {!exp.isApproved && !exp.isRejected && (
                      <button onClick={() => { setSelected(exp); setDecision({ isApproved: true, rejectionReason: '' }); }} className="text-xs px-3 py-1.5 bg-purple-50 text-purple-700 rounded hover:bg-purple-100">Moderate</button>
                    )}
                    <button onClick={() => deleteInterview(exp._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500"><Trash2 size={12} /></button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Moderate Interview Experience</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg text-sm space-y-2">
                <p><strong>{selected.company?.name || selected.companyName}</strong> — {selected.jobRole} ({selected.interviewYear})</p>
                <p className="text-gray-700 text-xs">{selected.overallExperience}</p>
                {selected.technicalQuestions?.length > 0 && (
                  <p className="text-xs text-purple-700">Tech Qs: {selected.technicalQuestions.join(' | ')}</p>
                )}
                {selected.hrQuestions?.length > 0 && (
                  <p className="text-xs text-amber-700">HR Qs: {selected.hrQuestions.join(' | ')}</p>
                )}
                {selected.tips && <p className="text-xs text-blue-700">Tips: {selected.tips}</p>}
              </div>
              <div>
                <Label>Decision</Label>
                <div className="flex gap-3 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={decision.isApproved} onChange={() => setDecision((d) => ({ ...d, isApproved: true }))} />
                    <span className="text-sm text-green-700 font-medium">Approve</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={!decision.isApproved} onChange={() => setDecision((d) => ({ ...d, isApproved: false }))} />
                    <span className="text-sm text-red-700 font-medium">Reject</span>
                  </label>
                </div>
              </div>
              {!decision.isApproved && (
                <div>
                  <Label>Reason</Label>
                  <Textarea value={decision.rejectionReason} onChange={(e) => setDecision((d) => ({ ...d, rejectionReason: e.target.value }))} placeholder="Rejection reason..." className="mt-1" />
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
            <Button onClick={moderate} disabled={submitting}>{submitting ? 'Processing...' : 'Submit Decision'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
