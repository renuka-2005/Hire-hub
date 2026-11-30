import { useState } from 'react';
import toast from 'react-hot-toast';
import { FileBarChart, Download, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';
export default function Reports() {
    const [activeReport, setActiveReport] = useState('placements');
    const [filters, setFilters] = useState({ batch: '', department: '', startDate: '', endDate: '', status: '' });
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const generateReport = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams(Object.fromEntries(Object.entries(filters).filter(([_, v]) => v)));
            const { data: res } = await api.get(`/reports/${activeReport}?${params}`);
            setData(res.data);
            toast.success('Report generated!');
        }
        catch {
            toast.error('Failed to generate report');
        }
        finally {
            setLoading(false);
        }
    };
    const exportCSV = () => {
        if (!data)
            return;
        const items = Array.isArray(data) ? data : data.placements || data.students || data.applications || [];
        if (!items.length) {
            toast.error('No data to export');
            return;
        }
        const headers = Object.keys(items[0]).filter(k => !['__v', 'timeline', 'readBy'].includes(k));
        const csvContent = [headers.join(','), ...items.map((row) => headers.map((h) => JSON.stringify(row[h] || '')).join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${activeReport}_report_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('CSV downloaded!');
    };
    const summary = data?.summary;
    const items = data?.placements || data?.students || data?.applications || (Array.isArray(data) ? data : []);
    return (<div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Generate Reports</h1>
        <p className="text-sm text-gray-500">Export placement data for analysis and accreditation</p>
      </div>

      {/* Report Type */}
      <div className="flex gap-3">
        {[
            { key: 'placements', label: 'Placement Report' },
            { key: 'students', label: 'Student Report' },
            { key: 'applications', label: 'Application Report' },
        ].map(r => (<button key={r.key} onClick={() => { setActiveReport(r.key); setData(null); }} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeReport === r.key ? 'bg-purple-600 text-white' : 'bg-white border hover:bg-gray-50 text-gray-700'}`}>
            {r.label}
          </button>))}
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold flex items-center gap-2"><Filter size={14}/> Filters</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <div>
              <Label className="text-xs">Batch</Label>
              <Input type="number" placeholder="2024" value={filters.batch} onChange={(e) => setFilters(f => ({ ...f, batch: e.target.value }))} className="mt-1 h-9"/>
            </div>
            <div>
              <Label className="text-xs">Department</Label>
              <Input placeholder="CS, IT..." value={filters.department} onChange={(e) => setFilters(f => ({ ...f, department: e.target.value }))} className="mt-1 h-9"/>
            </div>
            {activeReport === 'applications' && (<>
                <div>
                  <Label className="text-xs">Start Date</Label>
                  <Input type="date" value={filters.startDate} onChange={(e) => setFilters(f => ({ ...f, startDate: e.target.value }))} className="mt-1 h-9"/>
                </div>
                <div>
                  <Label className="text-xs">End Date</Label>
                  <Input type="date" value={filters.endDate} onChange={(e) => setFilters(f => ({ ...f, endDate: e.target.value }))} className="mt-1 h-9"/>
                </div>
                <div>
                  <Label className="text-xs">Status</Label>
                  <select value={filters.status} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))} className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm">
                    <option value="">All</option>
                    <option value="selected">Selected</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </>)}
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={generateReport} disabled={loading} className="flex items-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <FileBarChart size={14}/>}
              Generate Report
            </Button>
            {data && items.length > 0 && (<Button variant="outline" onClick={exportCSV} className="flex items-center gap-2">
                <Download size={14}/> Export CSV
              </Button>)}
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      {summary && (<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-sm"><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-purple-600">{summary.total}</p>
            <p className="text-xs text-gray-500">Total Records</p>
          </CardContent></Card>
          {summary.avgPackage && (<Card className="border-0 shadow-sm"><CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{summary.avgPackage} LPA</p>
              <p className="text-xs text-gray-500">Avg Package</p>
            </CardContent></Card>)}
          {summary.maxPackage && (<Card className="border-0 shadow-sm"><CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">{summary.maxPackage} LPA</p>
              <p className="text-xs text-gray-500">Max Package</p>
            </CardContent></Card>)}
          {summary.minPackage && (<Card className="border-0 shadow-sm"><CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-orange-600">{summary.minPackage} LPA</p>
              <p className="text-xs text-gray-500">Min Package</p>
            </CardContent></Card>)}
        </div>)}

      {/* Data Table */}
      {data && items.length > 0 && (<Card className="border-0 shadow-sm">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-semibold">{items.length} Records</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    {activeReport === 'placements' && ['Student', 'Company', 'Role', 'Package (LPA)', 'Type', 'Date'].map(h => (<th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>))}
                    {activeReport === 'students' && ['Student', 'Roll No', 'Department', 'Batch', 'CGPA', 'Status'].map(h => (<th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>))}
                    {activeReport === 'applications' && ['Student', 'Job', 'Company', 'Applied On', 'Status'].map(h => (<th key={h} className="text-left text-xs font-medium text-gray-500 px-4 py-3">{h}</th>))}
                  </tr>
                </thead>
                <tbody>
                  {items.slice(0, 50).map((item, i) => (<tr key={i} className="border-b hover:bg-gray-50">
                      {activeReport === 'placements' && (<>
                          <td className="px-4 py-3 text-sm">{item.student?.user?.name}</td>
                          <td className="px-4 py-3 text-sm">{item.company?.name || item.companyName}</td>
                          <td className="px-4 py-3 text-sm">{item.jobTitle}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-green-700">{item.package}</td>
                          <td className="px-4 py-3 text-xs capitalize">{item.type}</td>
                          <td className="px-4 py-3 text-xs text-gray-500">{formatDate(item.createdAt)}</td>
                        </>)}
                      {activeReport === 'students' && (<>
                          <td className="px-4 py-3 text-sm">{item.user?.name}</td>
                          <td className="px-4 py-3 text-sm">{item.rollNumber || '-'}</td>
                          <td className="px-4 py-3 text-sm">{item.department || '-'}</td>
                          <td className="px-4 py-3 text-sm">{item.batch || '-'}</td>
                          <td className="px-4 py-3 text-sm">{item.education?.graduationDetails?.cgpa || '-'}</td>
                          <td className="px-4 py-3"><Badge variant={item.isPlaced ? 'success' : 'secondary'} className="text-xs">{item.isPlaced ? 'Placed' : 'Seeking'}</Badge></td>
                        </>)}
                      {activeReport === 'applications' && (<>
                          <td className="px-4 py-3 text-sm">{item.student?.user?.name}</td>
                          <td className="px-4 py-3 text-sm">{item.job?.title}</td>
                          <td className="px-4 py-3 text-sm">{item.company?.name}</td>
                          <td className="px-4 py-3 text-xs text-gray-500">{formatDate(item.appliedAt)}</td>
                          <td className="px-4 py-3 text-xs capitalize">{item.status?.replace(/_/g, ' ')}</td>
                        </>)}
                    </tr>))}
                </tbody>
              </table>
              {items.length > 50 && <p className="text-xs text-center text-gray-400 py-3">Showing first 50 of {items.length}. Export CSV for all.</p>}
            </div>
          </CardContent>
        </Card>)}
      {data && items.length === 0 && (<Card className="border-0 shadow-sm"><CardContent className="text-center py-16 text-gray-500">No data found for selected filters</CardContent></Card>)}
    </div>);
}
