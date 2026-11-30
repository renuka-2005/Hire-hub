import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { MessageSquare, Plus, ThumbsUp } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function InterviewExperiences() {
  const [experiences, setExperiences] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [expRes, compRes] = await Promise.all([
        api.get('/interviews?limit=50'),
        api.get('/companies?limit=100'),
      ]);
      setExperiences(expRes.data.data || []);
      setCompanies(compRes.data.data || []);
    } catch {
      toast.error('Failed to load interview experiences');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (formData) => {
    setSubmitting(true);
    try {
      const rounds = (formData.roundsText || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [roundName, description] = line.split(':').map((s) => s.trim());
          return { roundName, description };
        });

      const technicalQuestions = (formData.technicalQuestionsText || '')
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean);

      const hrQuestions = (formData.hrQuestionsText || '')
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean);

      const payload = {
        company: formData.company || undefined,
        companyName: formData.companyName || undefined,
        jobRole: formData.jobRole,
        interviewYear: Number(formData.interviewYear),
        result: formData.result,
        difficulty: formData.difficulty,
        rounds,
        technicalQuestions,
        hrQuestions,
        overallExperience: formData.overallExperience,
        tips: formData.tips,
        isAnonymous: formData.isAnonymous,
      };

      await api.post('/interviews', payload);
      toast.success('Experience submitted for TPO moderation!');
      setShowForm(false);
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const upvote = async (id) => {
    try {
      const { data } = await api.patch(`/interviews/${id}/upvote`);
      setExperiences((prev) => prev.map((e) => (e._id === id ? { ...e, upvotes: data.data.upvotes } : e)));
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interview Experiences</h1>
          <p className="text-sm text-gray-500">Learn from peers' interview rounds, technical & HR questions, and prep tips</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
          <Plus size={16} /> Share Experience
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : experiences.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="text-center py-16 text-gray-500">
            <MessageSquare size={40} className="mx-auto mb-3 text-gray-300" />
            <p>No approved interview experiences yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp) => (
            <Card key={exp._id} className="border-0 shadow-sm">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {exp.company?.name || exp.companyName} — {exp.jobRole || 'Role'}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Shared by {exp.isAnonymous ? 'Anonymous' : exp.student?.user?.name}
                      {exp.interviewYear ? ` · Year ${exp.interviewYear}` : ''} · {formatDate(exp.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {exp.difficulty && <Badge variant="secondary" className="capitalize">{exp.difficulty.replace('_', ' ')}</Badge>}
                    {exp.result && (
                      <Badge variant={exp.result === 'selected' ? 'success' : exp.result === 'rejected' ? 'destructive' : 'secondary'} className="capitalize">
                        {exp.result}
                      </Badge>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-700 whitespace-pre-line">{exp.overallExperience}</p>

                {exp.rounds?.length > 0 && (
                  <div className="p-3 bg-gray-50 rounded-lg space-y-1.5">
                    <p className="text-xs font-semibold text-gray-700">Selection Rounds:</p>
                    {exp.rounds.map((r, i) => (
                      <p key={i} className="text-xs text-gray-600">
                        <strong>{i + 1}. {r.roundName}</strong>{r.description ? `: ${r.description}` : ''}
                      </p>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {exp.technicalQuestions?.length > 0 && (
                    <div className="p-3 bg-purple-50 rounded-lg space-y-1">
                      <p className="text-xs font-semibold text-purple-900">Technical Questions:</p>
                      <ul className="list-disc list-inside text-xs text-purple-800 space-y-0.5">
                        {exp.technicalQuestions.map((q, i) => <li key={i}>{q}</li>)}
                      </ul>
                    </div>
                  )}
                  {exp.hrQuestions?.length > 0 && (
                    <div className="p-3 bg-amber-50 rounded-lg space-y-1">
                      <p className="text-xs font-semibold text-amber-900">HR Questions:</p>
                      <ul className="list-disc list-inside text-xs text-amber-800 space-y-0.5">
                        {exp.hrQuestions.map((q, i) => <li key={i}>{q}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                {exp.tips && (
                  <div className="p-3 bg-blue-50 rounded-lg text-xs text-blue-900">
                    <strong>Preparation Tips:</strong> {exp.tips}
                  </div>
                )}

                <div className="pt-2 border-t flex items-center justify-between">
                  <button onClick={() => upvote(exp._id)} className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-blue-600">
                    <ThumbsUp size={14} /> Helpful ({exp.upvotes || 0})
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Share Interview Experience</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Company (from list)</Label>
                <select {...register('company')} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="">Select company (or type below)</option>
                  {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <Label>Or Company Name</Label>
                <Input {...register('companyName')} placeholder="If not listed above" className="mt-1" />
              </div>
              <div>
                <Label>Job Role *</Label>
                <Input {...register('jobRole', { required: true })} placeholder="e.g. SDE Intern" className="mt-1" />
              </div>
              <div>
                <Label>Interview Year *</Label>
                <Input type="number" defaultValue={new Date().getFullYear()} {...register('interviewYear', { required: true })} className="mt-1" />
              </div>
              <div>
                <Label>Difficulty Level</Label>
                <select {...register('difficulty')} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                  <option value="very_hard">Very Hard</option>
                </select>
              </div>
              <div>
                <Label>Result</Label>
                <select {...register('result')} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="selected">Selected</option>
                  <option value="rejected">Rejected</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <div>
              <Label>Selection Rounds (one per line, e.g. "Round 1: Online DSA Test")</Label>
              <Textarea {...register('roundsText')} placeholder={'Round 1: Online Assessment\nRound 2: Technical Interview\nRound 3: HR Interview'} rows={3} className="mt-1" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Technical Questions (one per line)</Label>
                <Textarea {...register('technicalQuestionsText')} placeholder={'Reverse a linked list\nExplain REST vs GraphQL'} rows={3} className="mt-1" />
              </div>
              <div>
                <Label>HR Questions (one per line)</Label>
                <Textarea {...register('hrQuestionsText')} placeholder={'Tell me about yourself\nWhy this company?'} rows={3} className="mt-1" />
              </div>
            </div>

            <div>
              <Label>Overall Experience *</Label>
              <Textarea {...register('overallExperience', { required: true })} placeholder="Summarize how the interview process went..." rows={3} className="mt-1" />
            </div>
            <div>
              <Label>Preparation Tips</Label>
              <Textarea {...register('tips')} placeholder="Resources and advice for juniors..." rows={2} className="mt-1" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('isAnonymous')} />
              Post anonymously
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Experience'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
