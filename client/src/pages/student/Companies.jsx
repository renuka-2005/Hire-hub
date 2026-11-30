import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Building2, Star } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import api from '../../lib/api';
export default function Companies() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    useEffect(() => {
        const fetchCompanies = async () => {
            setLoading(true);
            try {
                const { data } = await api.get(`/companies?limit=50${search ? `&search=${search}` : ''}`);
                setCompanies(data.data);
            }
            catch {
                toast.error('Failed to load companies');
            }
            finally {
                setLoading(false);
            }
        };
        fetchCompanies();
    }, [search]);
    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Recruiting Companies</h1>
        <p className="text-sm text-gray-500">Explore companies, their tech stacks, and student reviews</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
        <Input placeholder="Search companies..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)}/>
      </div>

      {loading ? (<div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"/>
        </div>) : (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.length === 0 ? (<div className="col-span-3 text-center py-16 text-gray-500">
              <Building2 size={40} className="mx-auto mb-3 text-gray-300"/>
              <p>No companies found</p>
            </div>) : companies.map((company) => (<Link key={company._id} to={`/student/companies/${company._id}`}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow h-full">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {company.logo ? (<img src={company.logo} alt={company.name} className="w-full h-full object-contain p-1"/>) : (<Building2 size={20} className="text-gray-400"/>)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{company.name}</h3>
                      <p className="text-xs text-gray-500">{company.industry || 'Technology'}</p>
                    </div>
                    {company.rating > 0 && (<span className="flex items-center gap-1 text-xs font-medium bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded-full">
                        <Star size={10} className="fill-yellow-500 text-yellow-500"/> {company.rating}
                      </span>)}
                  </div>
                  {company.description && <p className="text-xs text-gray-600 line-clamp-2 mb-3">{company.description}</p>}
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Badge variant="secondary" className="capitalize">{company.type || 'Other'}</Badge>
                    {company.headquarters && <span>{company.headquarters}</span>}
                  </div>
                </CardContent>
              </Card>
            </Link>))}
        </div>)}
    </div>);
}
