import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Building2, Globe, Star, MapPin, Briefcase } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [compRes, revRes] = await Promise.all([
          api.get(`/companies/${id}`),
          api.get(`/reviews?company=${id}`),
        ]);
        setCompany(compRes.data.data);
        setReviews(revRes.data.data || []);
      } catch {
        toast.error('Failed to load company');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!company) return <div className="text-center py-16 text-gray-500">Company not found</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
        <ArrowLeft size={16} /> Back to Companies
      </button>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start gap-4 flex-wrap">
            <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden">
              {company.logo ? <img src={company.logo} alt="" className="w-full h-full object-contain p-1" /> : <Building2 size={28} className="text-gray-400" />}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
                <Badge variant="secondary" className="capitalize">{company.type}</Badge>
                {company.rating > 0 && (
                  <span className="flex items-center gap-1 text-sm font-medium text-yellow-600">
                    <Star size={14} className="fill-yellow-500 text-yellow-500" /> {company.rating} ({company.totalReviews} reviews)
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-1">{company.industry}</p>
              <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-500">
                {company.headquarters && <span className="flex items-center gap-1"><MapPin size={12} />{company.headquarters}</span>}
                {company.website && (
                  <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                    <Globe size={12} /> Website
                  </a>
                )}
              </div>
            </div>
            <Link to="/student/reviews" className="text-xs px-3 py-2 bg-blue-50 text-blue-700 rounded-md font-medium hover:bg-blue-100">
              Submit Review
            </Link>
          </div>
          {company.description && <p className="text-sm text-gray-700 mt-4 pt-4 border-t">{company.description}</p>}
        </CardContent>
      </Card>

      {company.activeJobs?.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Active Job Openings</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {company.activeJobs.map((job) => (
              <Link key={job._id} to={`/student/jobs/${job._id}`} className="flex items-center justify-between p-3 rounded-lg border hover:bg-gray-50">
                <div className="flex items-center gap-2">
                  <Briefcase size={16} className="text-blue-600" />
                  <span className="font-medium text-sm">{job.title}</span>
                  <Badge variant="secondary" className="text-xs capitalize">{job.type}</Badge>
                </div>
                <span className="text-xs text-gray-500">Deadline: {formatDate(job.applicationDeadline)}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Student Reviews</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">No approved reviews yet.</p>
          ) : reviews.map((rev) => (
            <div key={rev._id} className="p-4 border rounded-lg space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{rev.isAnonymous ? 'Anonymous Student' : rev.student?.user?.name}</span>
                  {rev.designation && <span className="text-xs text-gray-500">· {rev.designation}</span>}
                  {rev.employmentType && <Badge variant="outline" className="text-xs capitalize">{rev.employmentType}</Badge>}
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-yellow-600">
                  <Star size={12} className="fill-yellow-500 text-yellow-500" /> {rev.rating}/5
                </span>
              </div>
              {rev.title && <h4 className="font-semibold text-sm">{rev.title}</h4>}
              {rev.writtenReview && <p className="text-xs text-gray-700">{rev.writtenReview}</p>}
              {rev.pros && <p className="text-xs text-green-700">✅ {rev.pros}</p>}
              {rev.cons && <p className="text-xs text-red-700">❌ {rev.cons}</p>}
              <p className="text-xs text-gray-400">{formatDate(rev.reviewDate || rev.createdAt)}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
