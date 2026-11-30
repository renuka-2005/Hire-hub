import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Search, Edit, Trash2, Building2, Globe, Star, ToggleLeft, ToggleRight, History, Upload } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';

export default function ManageCompanies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [historyCompany, setHistoryCompany] = useState(null);
  const [historyData, setHistoryData] = useState({ jobs: [], placements: [] });
  const [historyLoading, setHistoryLoading] = useState(false);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const { register, handleSubmit, reset, setValue } = useForm();

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: '20', ...(search && { search }) });
      const { data } = await api.get(`/companies?${params}`);
      setCompanies(data.data);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [page, search]);

  const openForm = (company) => {
    setEditing(company || null);
    setLogoFile(null);
    if (company) {
      ['name', 'industry', 'type', 'website', 'headquarters', 'description', 'employeeCount'].forEach((k) => setValue(k, company[k] || ''));
      setValue('contactPerson.name', company.contactPerson?.name || '');
      setValue('contactPerson.email', company.contactPerson?.email || '');
      setValue('contactPerson.phone', company.contactPerson?.phone || '');
    } else {
      reset();
    }
    setShowForm(true);
  };

  const onSubmit = async (formData) => {
    try {
      const fd = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (k === 'contactPerson' && v && typeof v === 'object') {
          Object.entries(v).forEach(([ck, cv]) => {
            if (cv !== undefined && cv !== '') fd.append(`contactPerson[${ck}]`, cv);
          });
        } else if (v !== undefined && v !== '') {
          fd.append(k, v);
        }
      });
      if (logoFile) fd.append('logo', logoFile);

      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editing) {
        await api.put(`/companies/${editing._id}`, fd, config);
        toast.success('Company updated');
      } else {
        await api.post('/companies', fd, config);
        toast.success('Company added');
      }
      setShowForm(false);
      reset();
      setLogoFile(null);
      fetchCompanies();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving company');
    }
  };

  const deleteCompany = async (id) => {
    if (!confirm('Delete this company?')) return;
    try {
      await api.delete(`/companies/${id}`);
      toast.success('Company deleted');
      fetchCompanies();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/companies/${id}/toggle`);
      toast.success('Status updated');
      fetchCompanies();
    } catch {
      toast.error('Failed to update');
    }
  };

  const openHistory = async (company) => {
    setHistoryCompany(company);
    setHistoryLoading(true);
    try {
      const [jobsRes, placeRes] = await Promise.all([
        api.get(`/jobs?company=${company._id}&status=&limit=50`),
        api.get(`/placements?company=${company._id}&limit=50`),
      ]);
      setHistoryData({
        jobs: jobsRes.data.data || [],
        placements: placeRes.data.data || [],
      });
    } catch {
      toast.error('Failed to load recruitment history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const companyTypes = ['product', 'service', 'startup', 'mnc', 'government', 'ngo', 'other'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Companies</h1>
          <p className="text-sm text-gray-500">Total: {pagination.total || 0} (informational entities managed by TPO)</p>
        </div>
        <Button onClick={() => openForm()} className="flex items-center gap-2"><Plus size={16} /> Add Company</Button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input placeholder="Search companies..." className="pl-9 max-w-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((company) => (
            <Card key={company._id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {company.logo ? <img src={company.logo} alt={company.name} className="w-full h-full object-contain p-1" /> : <Building2 size={20} className="text-gray-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{company.name}</h3>
                    <p className="text-xs text-gray-500">{company.industry || 'Technology'}</p>
                  </div>
                  <Badge variant={company.isActive ? 'success' : 'secondary'} className="text-xs flex-shrink-0">{company.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                  <span className="capitalize px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">{company.type || 'Other'}</span>
                  {company.rating > 0 && <span className="flex items-center gap-1"><Star size={10} className="text-yellow-500 fill-yellow-500" />{company.rating}</span>}
                  {company.website && <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline flex items-center gap-1"><Globe size={10} />Website</a>}
                </div>
                {company.description && <p className="text-xs text-gray-600 line-clamp-2 mb-3">{company.description}</p>}
                <div className="flex gap-1.5 mt-3 pt-3 border-t">
                  <button onClick={() => openForm(company)} className="flex-1 text-xs py-1.5 rounded-md border hover:bg-gray-50 flex items-center justify-center gap-1 text-gray-600">
                    <Edit size={12} /> Edit
                  </button>
                  <button onClick={() => openHistory(company)} className="flex-1 text-xs py-1.5 rounded-md border hover:bg-purple-50 flex items-center justify-center gap-1 text-purple-600">
                    <History size={12} /> History
                  </button>
                  <button onClick={() => toggleStatus(company._id)} className="text-xs p-1.5 rounded-md border hover:bg-yellow-50 text-yellow-600" title={company.isActive ? 'Deactivate' : 'Activate'}>
                    {company.isActive ? <ToggleLeft size={14} /> : <ToggleRight size={14} />}
                  </button>
                  <button onClick={() => deleteCompany(company._id)} className="text-xs p-1.5 rounded-md border hover:bg-red-50 text-red-500" title="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
          {companies.length === 0 && (
            <div className="col-span-3 text-center py-16 text-gray-500">
              <Building2 size={40} className="mx-auto mb-3 text-gray-300" />
              <p>No companies found. Add your first company!</p>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Company Dialog */}
      <Dialog open={showForm} onOpenChange={(o) => { setShowForm(o); if (!o) { reset(); setEditing(null); setLogoFile(null); } }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Company' : 'Add Company'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1">
                <Label>Company Name *</Label>
                <Input {...register('name', { required: true })} placeholder="e.g. Google" />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Company Logo</Label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 border rounded-md text-xs hover:bg-gray-50">
                    <Upload size={14} />
                    {logoFile ? logoFile.name : 'Upload Logo (PNG/JPG/WEBP)'}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
                  </label>
                  {editing?.logo && !logoFile && <img src={editing.logo} alt="" className="h-8 w-8 object-contain rounded" />}
                </div>
              </div>
              <div className="space-y-1">
                <Label>Industry</Label>
                <Input {...register('industry')} placeholder="e.g. Technology" />
              </div>
              <div className="space-y-1">
                <Label>Type</Label>
                <select {...register('type')} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {companyTypes.map((t) => <option key={t} value={t} className="capitalize">{t.toUpperCase()}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Website</Label>
                <Input {...register('website')} placeholder="https://company.com" />
              </div>
              <div className="space-y-1">
                <Label>Headquarters</Label>
                <Input {...register('headquarters')} placeholder="City, Country" />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Description</Label>
                <Textarea {...register('description')} placeholder="Company description..." rows={3} />
              </div>
              <div className="space-y-1">
                <Label>Contact Person Name</Label>
                <Input {...register('contactPerson.name')} placeholder="HR Name" />
              </div>
              <div className="space-y-1">
                <Label>Contact Email</Label>
                <Input {...register('contactPerson.email')} placeholder="hr@company.com" />
              </div>
              <div className="space-y-1">
                <Label>Contact Phone</Label>
                <Input {...register('contactPerson.phone')} placeholder="+91 98765 43210" />
              </div>
              <div className="space-y-1">
                <Label>Employee Count</Label>
                <Input {...register('employeeCount')} placeholder="1000-5000" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">{editing ? 'Update' : 'Add'} Company</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Recruitment History Dialog */}
      <Dialog open={!!historyCompany} onOpenChange={(o) => !o && setHistoryCompany(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Recruitment History — {historyCompany?.name}</DialogTitle>
          </DialogHeader>
          {historyLoading ? (
            <div className="flex justify-center py-10"><div className="w-6 h-6 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <p className="text-xl font-bold text-purple-700">{historyData.jobs.length}</p>
                  <p className="text-xs text-purple-600">Total Drives</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-xl font-bold text-green-700">{historyData.placements.length}</p>
                  <p className="text-xs text-green-600">Students Hired</p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-xl font-bold text-blue-700">
                    {historyData.placements.length
                      ? `${(historyData.placements.reduce((s, p) => s + (p.package || 0), 0) / historyData.placements.length).toFixed(1)} LPA`
                      : 'N/A'}
                  </p>
                  <p className="text-xs text-blue-600">Avg Package</p>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2">Past & Active Job Drives</h4>
                {historyData.jobs.length === 0 ? (
                  <p className="text-xs text-gray-500">No job drives recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {historyData.jobs.map((j) => (
                      <div key={j._id} className="flex items-center justify-between p-2.5 border rounded-lg text-xs">
                        <div>
                          <p className="font-medium text-gray-900">{j.title}</p>
                          <p className="text-gray-500 capitalize">{j.type} · {j.totalApplications || 0} applicants · {j.selectedCount || 0} selected</p>
                        </div>
                        <Badge variant={j.status === 'active' ? 'success' : 'secondary'} className="capitalize">{j.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-2">Hired Students</h4>
                {historyData.placements.length === 0 ? (
                  <p className="text-xs text-gray-500">No placements recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {historyData.placements.map((p) => (
                      <div key={p._id} className="flex items-center justify-between p-2.5 border rounded-lg text-xs">
                        <div>
                          <p className="font-medium text-gray-900">{p.student?.user?.name || 'Student'}</p>
                          <p className="text-gray-500">{p.jobTitle} · {formatDate(p.createdAt)}</p>
                        </div>
                        <span className="font-semibold text-green-700">{p.package} LPA</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
