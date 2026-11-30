import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Star, Plus, Building2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

const initialForm = {
  companyId: '',
  designation: '',
  employmentType: 'full-time',
  rating: 5,
  workCulture: 5,
  workLifeBalance: 5,
  learningOpportunities: 5,
  salaryBenefits: 5,
  careerGrowth: 5,
  title: '',
  writtenReview: '',
  pros: '',
  cons: '',
  isAnonymous: false,
};

export default function CompanyReviews() {
  const [reviews, setReviews] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [eligibleCompanies, setEligibleCompanies] = useState([]);
  const [companyFilter, setCompanyFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [revRes, compRes, eligRes] = await Promise.all([
        api.get(`/reviews?limit=50${companyFilter ? `&company=${companyFilter}` : ''}`),
        api.get('/companies?limit=100'),
        api.get('/reviews/eligible-companies'),
      ]);
      setReviews(revRes.data.data || []);
      setCompanies(compRes.data.data || []);
      setEligibleCompanies(eligRes.data.data || []);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [companyFilter]);

  const submitReview = async () => {
    if (!form.companyId || !form.designation.trim() || !form.writtenReview.trim()) {
      toast.error('Company, designation, and written review are required');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/reviews', form);
      toast.success('Review submitted for TPO moderation!');
      setShowForm(false);
      setForm(initialForm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    { key: 'workCulture', label: 'Work Environment' },
    { key: 'workLifeBalance', label: 'Work-Life Balance' },
    { key: 'learningOpportunities', label: 'Learning Opportunities' },
    { key: 'salaryBenefits', label: 'Salary & Benefits' },
    { key: 'careerGrowth', label: 'Career Growth' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Company Reviews & Ratings</h1>
          <p className="text-sm text-gray-500">Verified insights from students with placement or internship experience</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus size={16} /> Write Review
        </Button>
      </div>

      <div className="max-w-xs">
        <select value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All Companies</option>
          {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="text-center py-16 text-gray-500">
            <Star size={40} className="mx-auto mb-3 text-gray-300" />
            <p>No approved company reviews found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((rev) => (
            <Card key={rev._id} className="border-0 shadow-sm">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Building2 size={16} className="text-purple-600" />
                    <span className="font-semibold text-sm text-gray-900">{rev.company?.name}</span>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-medium bg-yellow-50 text-yellow-700 px-2.5 py-0.5 rounded-full">
                    <Star size={12} className="fill-yellow-500 text-yellow-500" /> {rev.rating}/5
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
                  {rev.designation && <span className="font-medium text-gray-700">{rev.designation}</span>}
                  {rev.employmentType && <Badge variant="secondary" className="capitalize text-xs">{rev.employmentType}</Badge>}
                </div>

                {rev.title && <h4 className="font-semibold text-sm text-gray-900">{rev.title}</h4>}
                {rev.writtenReview && <p className="text-xs text-gray-700 leading-relaxed">{rev.writtenReview}</p>}

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs bg-gray-50 p-2.5 rounded-lg">
                  {categories.map((cat) => (
                    <div key={cat.key} className="flex justify-between">
                      <span className="text-gray-500">{cat.label}:</span>
                      <span className="font-medium text-gray-800">{rev[cat.key] || '-'}/5</span>
                    </div>
                  ))}
                </div>

                {rev.pros && <p className="text-xs text-green-700">✅ <strong>Pros:</strong> {rev.pros}</p>}
                {rev.cons && <p className="text-xs text-red-700">❌ <strong>Cons:</strong> {rev.cons}</p>}

                <div className="flex items-center justify-between pt-2 border-t text-xs text-gray-400">
                  <span>{rev.isAnonymous ? 'Anonymous' : rev.student?.user?.name || 'Student'}</span>
                  <span>{formatDate(rev.reviewDate || rev.createdAt)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Submit Company Review</DialogTitle></DialogHeader>
          {eligibleCompanies.length === 0 ? (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900 flex items-start gap-2">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Not eligible to submit a review yet</p>
                <p className="text-xs mt-1">Only students with a verified placement or selected internship/employment record at a company can submit a review.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label>Eligible Company *</Label>
                  <select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="">Select company</option>
                    {eligibleCompanies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Designation *</Label>
                  <Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="e.g. SDE Intern" className="mt-1" />
                </div>
                <div>
                  <Label>Employment Type *</Label>
                  <select value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="full-time">Full-Time</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-xs">Overall Rating *</Label>
                  <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm">
                    {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>
                {categories.map((cat) => (
                  <div key={cat.key}>
                    <Label className="text-xs">{cat.label}</Label>
                    <select value={form[cat.key]} onChange={(e) => setForm({ ...form, [cat.key]: Number(e.target.value) })} className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm">
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}/5</option>)}
                    </select>
                  </div>
                ))}
              </div>

              <div>
                <Label>Review Headline</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Great learning culture" className="mt-1" />
              </div>
              <div>
                <Label>Written Review *</Label>
                <Textarea value={form.writtenReview} onChange={(e) => setForm({ ...form, writtenReview: e.target.value })} placeholder="Share your detailed experience..." rows={3} className="mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Pros</Label>
                  <Textarea value={form.pros} onChange={(e) => setForm({ ...form, pros: e.target.value })} rows={2} className="mt-1" />
                </div>
                <div>
                  <Label>Cons</Label>
                  <Textarea value={form.cons} onChange={(e) => setForm({ ...form, cons: e.target.value })} rows={2} className="mt-1" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isAnonymous} onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })} />
                Post anonymously
              </label>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            {eligibleCompanies.length > 0 && (
              <Button onClick={submitReview} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Review'}</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
