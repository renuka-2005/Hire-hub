import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, MapPin, Clock, CheckCircle, Building2, Send, Bookmark, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import api from '../../lib/api';
import { formatDate, getJobTypeColor, calculateDaysLeft } from '../../lib/utils';

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.data);
      } catch {
        toast.error('Failed to load job');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post('/applications', { jobId: job._id, coverLetter });
      toast.success('Application submitted successfully!');
      setJob((j) => ({ ...j, hasApplied: true }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const toggleBookmark = async () => {
    try {
      const { data } = await api.post(`/students/me/bookmarks/${job._id}`);
      toast.success(data.message);
      setJob((j) => ({ ...j, isBookmarked: data.isBookmarked }));
    } catch {
      toast.error('Failed to update bookmark');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!job) return <div className="text-center py-16 text-gray-500">Job not found</div>;

  const daysLeft = calculateDaysLeft(job.applicationDeadline);

  return (
    <div className="space-y-6 max-w-4xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
        <ArrowLeft size={16} /> Back to Jobs
      </button>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
                {job.company?.logo ? (
                  <img src={job.company.logo} alt={job.company.name} className="w-full h-full object-contain p-1" />
                ) : (
                  <Building2 size={28} className="text-gray-400" />
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-gray-600 font-medium">{job.company?.name}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                  <span className={`px-2 py-0.5 rounded-full font-medium ${getJobTypeColor(job.type)}`}>{job.type}</span>
                  {job.location && <span className="flex items-center gap-1"><MapPin size={12} />{job.location}</span>}
                  {job.salaryMin && <span className="font-semibold text-green-700">₹{job.salaryMin}–{job.salaryMax} LPA</span>}
                  <span className="flex items-center gap-1"><Clock size={12} />Deadline: {formatDate(job.applicationDeadline)} ({daysLeft > 0 ? `${daysLeft}d left` : 'Expired'})</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={toggleBookmark} className="flex items-center gap-1.5">
                <Bookmark size={14} className={job.isBookmarked ? 'fill-amber-500 text-amber-500' : ''} />
                {job.isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
              {job.hasApplied && (
                <Badge variant="success" className="px-4 py-1.5 text-sm flex items-center gap-1">
                  <CheckCircle size={14} /> Already Applied
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Job Description</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm text-gray-700 whitespace-pre-line">
            <p>{job.description}</p>
            {job.skills?.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-base">Eligibility Check</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="mb-3">
                {job.isEligible ? (
                  <div className="p-2.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium flex items-center gap-2">
                    <CheckCircle size={14} /> You meet all eligibility criteria!
                  </div>
                ) : (
                  <div className="p-2.5 bg-red-50 text-red-700 rounded-lg text-xs space-y-1">
                    <div className="font-medium flex items-center gap-1.5"><AlertCircle size={14} /> Not Eligible:</div>
                    {job.eligibilityReasons?.map((r, i) => <p key={i}>• {r}</p>)}
                  </div>
                )}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Min CGPA:</span>
                <span className="font-medium">{job.eligibility?.minCGPA || 'No minimum'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Max Backlogs:</span>
                <span className="font-medium">{job.eligibility?.maxBacklogs ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Openings:</span>
                <span className="font-medium">{job.openings || 1}</span>
              </div>
              {job.eligibility?.otherCriteria && (
                <p className="text-xs text-gray-600 pt-2 border-t">{job.eligibility.otherCriteria}</p>
              )}
            </CardContent>
          </Card>

          {!job.hasApplied && job.status === 'active' && daysLeft >= 0 && (
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">Apply Now</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs">Cover Letter (Optional)</Label>
                  <Textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Why are you a good fit?"
                    rows={3}
                    className="mt-1"
                  />
                </div>
                <Button onClick={handleApply} disabled={applying || !job.isEligible} className="w-full flex items-center gap-2">
                  <Send size={14} />
                  {applying ? 'Submitting...' : job.isEligible ? 'Submit Application' : 'Not Eligible'}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
