import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Star, Trash2 } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import api from '../../lib/api';
import { formatDate, getInitials } from '../../lib/utils';

export default function ManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState({ isApproved: true, rejectionReason: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50', ...(filter && { isApproved: filter }) });
      const { data } = await api.get(`/reviews?${params}`);
      setReviews(data.data);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [filter]);

  const moderate = async () => {
    setSubmitting(true);
    try {
      await api.patch(`/reviews/${selected._id}/moderate`, decision);
      toast.success(decision.isApproved ? 'Review approved!' : 'Review rejected');
      setSelected(null);
      fetchReviews();
    } catch {
      toast.error('Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteReview = async (id) => {
    if (!confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Deleted');
      fetchReviews();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const StarRating = ({ value }) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={12} className={i <= value ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'} />
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Company Reviews</h1>
          <p className="text-sm text-gray-500">Moderate student reviews before they go public</p>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All Reviews</option>
          <option value="false">Pending</option>
          <option value="true">Approved</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <Card className="border-0 shadow-sm"><CardContent className="text-center py-16 text-gray-500">
              <Star size={40} className="mx-auto mb-3 text-gray-300" /><p>No reviews found</p>
            </CardContent></Card>
          ) : reviews.map((review) => (
            <Card key={review._id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={review.student?.user?.avatar} />
                        <AvatarFallback className="text-xs">{review.isAnonymous ? 'AN' : (review.student?.user?.name ? getInitials(review.student.user.name) : '?')}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{review.isAnonymous ? 'Anonymous' : review.student?.user?.name}</p>
                        <p className="text-xs text-gray-500">
                          {review.company?.name} · {review.designation || 'Employee'} ({review.employmentType || 'full-time'})
                        </p>
                      </div>
                      <StarRating value={review.rating} />
                      <Badge variant={review.isApproved ? 'success' : review.isRejected ? 'destructive' : 'warning'} className="text-xs ml-auto">
                        {review.isApproved ? 'Approved' : review.isRejected ? 'Rejected' : 'Pending'}
                      </Badge>
                    </div>
                    {review.title && <h4 className="text-sm font-semibold mb-1">{review.title}</h4>}
                    {review.writtenReview && <p className="text-xs text-gray-700 mb-2">{review.writtenReview}</p>}
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-2">
                      <span>Env: {review.workCulture || '-'}/5</span>
                      <span>WLB: {review.workLifeBalance || '-'}/5</span>
                      <span>Learning: {review.learningOpportunities || '-'}/5</span>
                      <span>Pay: {review.salaryBenefits || '-'}/5</span>
                      <span>Growth: {review.careerGrowth || '-'}/5</span>
                    </div>
                    {review.pros && <p className="text-xs text-green-700 mb-1">✅ {review.pros}</p>}
                    {review.cons && <p className="text-xs text-red-700">❌ {review.cons}</p>}
                    <p className="text-xs text-gray-400 mt-2">{formatDate(review.reviewDate || review.createdAt)}</p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {!review.isApproved && !review.isRejected && (
                      <button onClick={() => { setSelected(review); setDecision({ isApproved: true, rejectionReason: '' }); }} className="text-xs px-3 py-1.5 bg-purple-50 text-purple-700 rounded hover:bg-purple-100">Moderate</button>
                    )}
                    <button onClick={() => deleteReview(review._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500"><Trash2 size={12} /></button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Moderate Review</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg text-sm space-y-1">
                <p><strong>Company:</strong> {selected.company?.name}</p>
                <p><strong>Role:</strong> {selected.designation} ({selected.employmentType})</p>
                <p><strong>Overall Rating:</strong> {selected.rating}/5</p>
                {selected.writtenReview && <p className="text-gray-700 mt-1">{selected.writtenReview}</p>}
                {selected.pros && <p className="text-green-700 mt-1">Pros: {selected.pros}</p>}
                {selected.cons && <p className="text-red-700 mt-1">Cons: {selected.cons}</p>}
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
                  <Textarea value={decision.rejectionReason} onChange={(e) => setDecision((d) => ({ ...d, rejectionReason: e.target.value }))} placeholder="Why is this being rejected?" className="mt-1" />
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
