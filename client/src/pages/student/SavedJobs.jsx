import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bookmark, Briefcase, MapPin, Clock, Trash2 } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import api from '../../lib/api';
import { getJobTypeColor, calculateDaysLeft } from '../../lib/utils';

export default function SavedJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/students/me/bookmarks');
      setJobs(data.data || []);
    } catch {
      toast.error('Failed to load saved jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, []);

  const removeBookmark = async (jobId) => {
    try {
      await api.post(`/students/me/bookmarks/${jobId}`);
      toast.success('Removed from saved jobs');
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch {
      toast.error('Failed to remove bookmark');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Saved Jobs</h1>
          <p className="text-sm text-gray-500">Opportunities you bookmarked for quick access</p>
        </div>
        <Link to="/student/jobs">
          <Button variant="outline" size="sm">Browse Opportunities</Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : jobs.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="text-center py-16 text-gray-500">
            <Bookmark size={40} className="mx-auto mb-3 text-gray-300" />
            <p>No saved jobs yet. Bookmark opportunities while browsing!</p>
            <Link to="/student/jobs"><Button className="mt-4">Browse Jobs</Button></Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobs.map((job) => {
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
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getJobTypeColor(job.type)}`}>
                      {job.type}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">{job.description}</p>

                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-4">
                    {job.location && <span className="flex items-center gap-1"><MapPin size={12} />{job.location}</span>}
                    {job.salaryMin && <span className="font-medium text-green-700">₹{job.salaryMin}–{job.salaryMax} LPA</span>}
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {daysLeft > 0 ? `${daysLeft} days left` : 'Closed'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <button onClick={() => removeBookmark(job._id)} className="text-xs text-red-600 hover:text-red-700 flex items-center gap-1">
                      <Trash2 size={14} /> Remove
                    </button>
                    <Link to={`/student/jobs/${job._id}`}>
                      <Button size="sm">View & Apply</Button>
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
