import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Briefcase, MapPin, Clock, CheckCircle, Sparkles, Bookmark, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import api from '../../lib/api';
import { getJobTypeColor, calculateDaysLeft } from '../../lib/utils';

export default function JobListings() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [viewMode, setViewMode] = useState('all');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let endpoint = `/jobs?status=active${search ? `&search=${search}` : ''}${typeFilter ? `&type=${typeFilter}` : ''}`;
      if (viewMode === 'eligible') endpoint = '/jobs/eligible';
      if (viewMode === 'bookmarked') endpoint = '/students/me/bookmarks';
      const { data } = await api.get(endpoint);
      let list = data.data || [];
      if (viewMode === 'bookmarked') {
        list = list.map((j) => ({ ...j, isBookmarked: true }));
      }
      setJobs(list);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [search, typeFilter, viewMode]);

  const toggleBookmark = async (jobId) => {
    try {
      const { data } = await api.post(`/students/me/bookmarks/${jobId}`);
      toast.success(data.message);
      if (viewMode === 'bookmarked' && !data.isBookmarked) {
        setJobs((prev) => prev.filter((j) => j._id !== jobId));
      } else {
        setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, isBookmarked: data.isBookmarked } : j)));
      }
    } catch {
      toast.error('Failed to update bookmark');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Job & Internship Opportunities</h1>
          <p className="text-sm text-gray-500">Explore active campus drives, check eligibility, and bookmark opportunities</p>
        </div>
        <div className="flex gap-2">
          <Button variant={viewMode === 'all' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('all')}>
            All Jobs
          </Button>
          <Button variant={viewMode === 'eligible' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('eligible')} className="flex items-center gap-1.5">
            <Sparkles size={14} /> Eligible Only
          </Button>
          <Button variant={viewMode === 'bookmarked' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('bookmarked')} className="flex items-center gap-1.5">
            <Bookmark size={14} /> Bookmarked
          </Button>
        </div>
      </div>

      {viewMode === 'all' && (
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search job title..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="">All Types</option>
            <option value="full-time">Full Time</option>
            <option value="internship">Internship</option>
            <option value="contract">Contract</option>
            <option value="part-time">Part Time</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.length === 0 ? (
            <div className="col-span-2 text-center py-16 text-gray-500">
              <Briefcase size={40} className="mx-auto mb-3 text-gray-300" />
              <p>{viewMode === 'bookmarked' ? 'No bookmarked jobs yet' : 'No active job openings match your criteria'}</p>
            </div>
          ) : jobs.map((job) => {
            const daysLeft = calculateDaysLeft(job.applicationDeadline);
            return (
              <Card key={job._id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {job.company?.logo ? (
                        <img src={job.company.logo} alt={job.company.name} className="w-full h-full object-contain p-1" />
                      ) : (
                        <Briefcase size={20} className="text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{job.title}</h3>
                      <p className="text-sm text-gray-500 truncate">{job.company?.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getJobTypeColor(job.type)}`}>
                        {job.type}
                      </span>
                      <button
                        onClick={() => toggleBookmark(job._id)}
                        className={`p-1.5 rounded-lg border transition-colors ${job.isBookmarked ? 'bg-amber-50 border-amber-200 text-amber-600' : 'hover:bg-gray-50 text-gray-400'}`}
                        title={job.isBookmarked ? 'Remove bookmark' : 'Bookmark job'}
                      >
                        <Bookmark size={16} className={job.isBookmarked ? 'fill-amber-500' : ''} />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">{job.description}</p>

                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-3">
                    {job.location && <span className="flex items-center gap-1"><MapPin size={12} />{job.location}</span>}
                    {job.salaryMin && <span className="font-medium text-green-700">₹{job.salaryMin}–{job.salaryMax} LPA</span>}
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {daysLeft > 0 ? `${daysLeft} days left` : 'Closed'}
                    </span>
                  </div>

                  {job.isEligible !== undefined && (
                    <div className="mb-3">
                      {job.isEligible ? (
                        <Badge variant="success" className="text-xs">✓ You are eligible</Badge>
                      ) : (
                        <div className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2.5 py-1 rounded-md">
                          <AlertCircle size={12} className="flex-shrink-0" />
                          <span className="truncate">{job.eligibilityReasons?.[0] || 'Not eligible'}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t">
                    {job.eligibility?.minCGPA ? (
                      <span className="text-xs text-gray-500">Min CGPA: {job.eligibility.minCGPA}</span>
                    ) : <span />}
                    <Link to={`/student/jobs/${job._id}`}>
                      <Button size="sm" variant={job.hasApplied ? 'outline' : 'default'}>
                        {job.hasApplied ? (
                          <span className="flex items-center gap-1 text-green-600"><CheckCircle size={14} /> Applied</span>
                        ) : 'View & Apply'}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
