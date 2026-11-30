import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Search, Edit, Trash2, Briefcase, Users, Clock, Send } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import api from '../../lib/api';
import { getStatusColor, getJobTypeColor, calculateDaysLeft, formatDate } from '../../lib/utils';

const appStatuses = ['applied', 'under_review', 'shortlisted', 'assessment_scheduled', 'interview_scheduled', 'selected', 'rejected', 'withdrawn'];

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  // Per-job applicants modal state
  const [applicantsJob, setApplicantsJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        ...(search && { search }),
        ...(statusFilter && { status: statusFilter }),
      });
      const [jobsRes, companiesRes] = await Promise.all([
        api.get(`/jobs?${params}`),
        api.get('/companies?limit=100'),
      ]);
      setJobs(jobsRes.data.data);
      setPagination(jobsRes.data.pagination);
      setCompanies(companiesRes.data.data);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, search, statusFilter]);

  const openForm = (job) => {
    setEditing(job || null);
    if (job) {
      setValue('company', job.company?._id);
      setValue('title', job.title);
      setValue('type', job.type);
      setValue('status', job.status || 'active');
      setValue('description', job.description);
      setValue('location', job.location || '');
      setValue('salaryMin', job.salaryMin || '');
      setValue('salaryMax', job.salaryMax || '');
      setValue('stipend', job.stipend || '');
      setValue('openings', job.openings || 1);
      setValue('skillsText', (job.skills || []).join(', '));
      setValue('branchesText', (job.eligibility?.allowedBranches || []).join(', '));
      setValue('batchesText', (job.eligibility?.allowedBatches || []).join(', '));
      setValue('selectionProcessText', (job.rounds || []).map((r) => r.name).filter(Boolean).join(', '));
      setValue('applicationDeadline', job.applicationDeadline?.split('T')[0]);
      setValue('eligibility.minCGPA', job.eligibility?.minCGPA ?? '');
      setValue('eligibility.maxBacklogs', job.eligibility?.maxBacklogs ?? 0);
      setValue('eligibility.otherCriteria', job.eligibility?.otherCriteria || '');
    } else {
      reset({ status: 'active', type: 'full-time', openings: 1 });
    }
    setShowForm(true);
  };

  const onSubmit = async (formData) => {
    try {
      const payload = {
        ...formData,
        skills: (formData.skillsText || '').split(',').map((s) => s.trim()).filter(Boolean),
        rounds: (formData.selectionProcessText || '').split(',').map((name) => ({ name: name.trim() })).filter((r) => r.name),
        eligibility: {
          ...formData.eligibility,
          allowedBranches: (formData.branchesText || '').split(',').map((b) => b.trim()).filter(Boolean),
          allowedBatches: (formData.batchesText || '').split(',').map((y) => parseInt(y.trim(), 10)).filter((y) => !isNaN(y)),
        },
      };
      delete payload.skillsText;
      delete payload.branchesText;
      delete payload.batchesText;
      delete payload.selectionProcessText;

      if (editing) {
        await api.put(`/jobs/${editing._id}`, payload);
        toast.success('Job updated');
      } else {
        await api.post('/jobs', payload);
        toast.success('Job saved! Eligible students notified if published.');
      }
      setShowForm(false);
      reset();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving job');
    }
  };

  const deleteJob = async (id) => {
    if (!confirm('Delete this job posting?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      toast.success('Job deleted');
      fetchData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/jobs/${id}/status`, { status });
      toast.success(`Job ${status === 'active' ? 'published' : status}`);
      fetchData();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const openApplicants = async (job) => {
    setApplicantsJob(job);
    setLoadingApplicants(true);
    try {
      const { data } = await api.get(`/applications/job/${job._id}?limit=100`);
      setApplicants(data.data || []);
    } catch {
      toast.error('Failed to load applicants');
    } finally {
      setLoadingApplicants(false);
    }
  };

  const shortlistApplicant = async (appId) => {
    try {
      await api.patch(`/applications/${appId}/shortlist`, { note: 'Shortlisted by TPO' });
      toast.success('Candidate shortlisted');
      setApplicants((prev) => prev.map((a) => (a._id === appId ? { ...a, status: 'shortlisted', isShortlisted: true } : a)));
    } catch {
      toast.error('Failed to shortlist');
    }
  };

  const changeApplicantStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      toast.success(`Status updated to ${status.replace(/_/g, ' ')}`);
      setApplicants((prev) => prev.map((a) => (a._id === appId ? { ...a, status } : a)));
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs & Internships</h1>
          <p className="text-sm text-gray-500">Total: {pagination.total || 0}</p>
        </div>
        <Button onClick={() => openForm()} className="flex items-center gap-2"><Plus size={16} /> Post Job</Button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <Input placeholder="Search jobs..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All Status</option>
          <option value="active">Active (Published)</option>
          <option value="draft">Draft</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const daysLeft = calculateDaysLeft(job.applicationDeadline);
            return (
              <Card key={job._id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4 flex-wrap">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {job.company?.logo ? <img src={job.company.logo} alt="" className="w-full h-full object-contain p-1" /> : <Briefcase size={20} className="text-gray-400" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-gray-900">{job.title}</h3>
                          <p className="text-sm text-gray-500">{job.company?.name} · {job.location || 'Location TBD'}</p>
                        </div>
                        <div className="flex gap-2 items-center flex-shrink-0">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${getJobTypeColor(job.type)}`}>{job.type}</span>
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(job.status)}`}>{job.status}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Users size={12} />{job.totalApplications || 0} applications</span>
                        <span className="flex items-center gap-1"><Clock size={12} />{daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed'}</span>
                        {job.salaryMin && <span>₹{job.salaryMin}–{job.salaryMax} LPA</span>}
                        {job.stipend && <span>Stipend: ₹{job.stipend}/mo</span>}
                        <span>{job.openings} vacancy(s)</span>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0 items-center">
                      <Button size="sm" variant="outline" onClick={() => openApplicants(job)} className="text-xs">
                        <Users size={12} className="mr-1" /> Applicants
                      </Button>
                      <button onClick={() => openForm(job)} className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors" title="Edit"><Edit size={14} /></button>
                      {job.status === 'draft' && (
                        <button onClick={() => updateStatus(job._id, 'active')} className="text-xs px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 flex items-center gap-1">
                          <Send size={12} /> Publish
                        </button>
                      )}
                      {job.status === 'active' && <button onClick={() => updateStatus(job._id, 'closed')} className="text-xs px-3 py-1.5 rounded-lg border hover:bg-gray-50 text-gray-600">Close</button>}
                      {job.status === 'closed' && <button onClick={() => updateStatus(job._id, 'active')} className="text-xs px-3 py-1.5 rounded-lg border hover:bg-green-50 text-green-600">Reopen</button>}
                      <button onClick={() => deleteJob(job._id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors" title="Delete"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {jobs.length === 0 && (
            <Card className="border-0 shadow-sm"><CardContent className="text-center py-16 text-gray-500">
              <Briefcase size={40} className="mx-auto mb-3 text-gray-300" />
              <p>No jobs found. Post your first job opportunity!</p>
            </CardContent></Card>
          )}
        </div>
      )}

      {/* Job Form Dialog */}
      <Dialog open={showForm} onOpenChange={(o) => { setShowForm(o); if (!o) { reset(); setEditing(null); } }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Job' : 'Post New Job'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label>Company *</Label>
                <select {...register('company', { required: true })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="">Select company</option>
                  {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Job Type *</Label>
                <select {...register('type', { required: true })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="full-time">Full Time</option>
                  <option value="internship">Internship</option>
                  <option value="contract">Contract</option>
                  <option value="part-time">Part Time</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Job Title *</Label>
                <Input {...register('title', { required: true })} placeholder="e.g. Software Engineer" />
              </div>
              <div className="space-y-1">
                <Label>Publish Status</Label>
                <select {...register('status')} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="active">Published (Active)</option>
                  <option value="draft">Save as Draft</option>
                </select>
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Job Description *</Label>
                <Textarea {...register('description', { required: true })} placeholder="Describe the role..." rows={3} />
              </div>
              <div className="space-y-1">
                <Label>Location</Label>
                <Input {...register('location')} placeholder="e.g. Bangalore" />
              </div>
              <div className="space-y-1">
                <Label>Number of Vacancies</Label>
                <Input type="number" {...register('openings')} placeholder="1" />
              </div>
              <div className="space-y-1">
                <Label>Min Package (LPA)</Label>
                <Input type="number" step="0.1" {...register('salaryMin')} placeholder="5" />
              </div>
              <div className="space-y-1">
                <Label>Max Package (LPA)</Label>
                <Input type="number" step="0.1" {...register('salaryMax')} placeholder="10" />
              </div>
              <div className="space-y-1">
                <Label>Internship Stipend (₹/month)</Label>
                <Input type="number" {...register('stipend')} placeholder="25000" />
              </div>
              <div className="space-y-1">
                <Label>Application Deadline *</Label>
                <Input type="date" {...register('applicationDeadline', { required: true })} />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Required Skills (comma separated)</Label>
                <Input {...register('skillsText')} placeholder="React.js, Node.js, MongoDB, SQL" />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Selection Process Rounds (comma separated)</Label>
                <Input {...register('selectionProcessText')} placeholder="Online Assessment, Technical Round 1, HR Interview" />
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-700 mb-3">Eligibility Criteria</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Min CGPA</Label>
                  <Input type="number" step="0.1" {...register('eligibility.minCGPA')} placeholder="6.0" />
                </div>
                <div className="space-y-1">
                  <Label>Max Active Backlogs Allowed</Label>
                  <Input type="number" {...register('eligibility.maxBacklogs')} placeholder="0" />
                </div>
                <div className="space-y-1">
                  <Label>Eligible Branches (comma separated, blank = all)</Label>
                  <Input {...register('branchesText')} placeholder="Computer Science, Information Technology" />
                </div>
                <div className="space-y-1">
                  <Label>Eligible Graduation Years (comma separated)</Label>
                  <Input {...register('batchesText')} placeholder="2025, 2026" />
                </div>
                <div className="col-span-2 space-y-1">
                  <Label>Other Criteria</Label>
                  <Textarea {...register('eligibility.otherCriteria')} placeholder="Any additional criteria..." rows={2} />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">{editing ? 'Update Job' : 'Save Job'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Per-Job Applicants Modal */}
      <Dialog open={!!applicantsJob} onOpenChange={(o) => !o && setApplicantsJob(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Applicants — {applicantsJob?.title} ({applicantsJob?.company?.name})</DialogTitle>
          </DialogHeader>
          {loadingApplicants ? (
            <div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
          ) : applicants.length === 0 ? (
            <p className="text-center py-10 text-sm text-gray-500">No applicants for this job yet.</p>
          ) : (
            <div className="space-y-3">
              {applicants.map((app) => (
                <div key={app._id} className="p-3 border rounded-lg flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <p className="font-medium text-sm text-gray-900">{app.student?.user?.name}</p>
                    <p className="text-xs text-gray-500">
                      {app.student?.department || 'N/A'} · CGPA: {app.student?.education?.graduationDetails?.cgpa || '-'} · Applied {formatDate(app.appliedAt)}
                    </p>
                    {app.resumeUrl && (
                      <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">
                        View Resume
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!app.isShortlisted && app.status === 'applied' && (
                      <Button size="sm" variant="outline" onClick={() => shortlistApplicant(app._id)} className="text-xs">
                        Shortlist
                      </Button>
                    )}
                    <select
                      value={app.status}
                      onChange={(e) => changeApplicantStatus(app._id, e.target.value)}
                      className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                    >
                      {appStatuses.map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
