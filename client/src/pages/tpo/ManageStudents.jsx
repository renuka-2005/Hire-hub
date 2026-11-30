import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Eye, Trash2, ToggleLeft, ToggleRight, Download } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import api from '../../lib/api';
import { getInitials } from '../../lib/utils';
export default function ManageStudents() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState({ department: '', batch: '', isPlaced: '' });
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({});
    const [selectedStudent, setSelectedStudent] = useState(null);
    const fetchStudents = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: '20',
                ...(search && { search }),
                ...Object.fromEntries(Object.entries(filter).filter(([_, v]) => v)),
            });
            const { data } = await api.get(`/students?${params}`);
            setStudents(data.data);
            setPagination(data.pagination);
        }
        catch {
            toast.error('Failed to load students');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchStudents();
    }, [page, search, filter]);
    const toggleStatus = async (student) => {
        try {
            await api.patch(`/students/${student._id}/toggle`);
            toast.success('Status updated');
            fetchStudents();
        }
        catch {
            toast.error('Failed to update status');
        }
    };
    const deleteStudent = async (id) => {
        if (!confirm('Are you sure? This cannot be undone.'))
            return;
        try {
            await api.delete(`/students/${id}`);
            toast.success('Student deleted');
            fetchStudents();
        }
        catch {
            toast.error('Failed to delete student');
        }
    };
    const departments = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Chemical', 'MBA', 'MCA'];
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Students</h1>
          <p className="text-sm text-gray-500 mt-1">Total: {pagination.total || 0} students</p>
        </div>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-48">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
              <Input placeholder="Search students..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)}/>
            </div>
            <select value={filter.department} onChange={(e) => setFilter((f) => ({ ...f, department: e.target.value }))} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={filter.batch} onChange={(e) => setFilter((f) => ({ ...f, batch: e.target.value }))} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="">All Batches</option>
              {[2024, 2025, 2026, 2027].map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <select value={filter.isPlaced} onChange={(e) => setFilter((f) => ({ ...f, isPlaced: e.target.value }))} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="">All Students</option>
              <option value="true">Placed</option>
              <option value="false">Unplaced</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {loading ? (<div className="flex justify-center py-16">
              <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"/>
            </div>) : (<div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Student</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Roll No</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Department</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Batch</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Profile</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Placement</th>
                    <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (<tr><td colSpan={8} className="text-center py-12 text-gray-500">No students found</td></tr>) : students.map((student) => (<tr key={student._id} className="border-b hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={student.user?.avatar}/>
                            <AvatarFallback className="text-xs bg-purple-100 text-purple-700">
                              {student.user?.name ? getInitials(student.user.name) : '?'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{student.user?.name}</p>
                            <p className="text-xs text-gray-500">{student.user?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{student.rollNumber || '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{student.department || '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{student.batch || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500 rounded-full" style={{ width: `${student.profileCompleteness || 0}%` }}/>
                          </div>
                          <span className="text-xs text-gray-600">{student.profileCompleteness || 0}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={student.user?.isActive ? 'success' : 'destructive'} className="text-xs">
                          {student.user?.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={student.isPlaced ? 'success' : 'secondary'} className="text-xs">
                          {student.isPlaced ? 'Placed' : 'Seeking'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setSelectedStudent(student)} className="p-1.5 hover:bg-blue-50 rounded text-blue-600" title="View">
                            <Eye size={14}/>
                          </button>
                          <button onClick={() => toggleStatus(student)} className="p-1.5 hover:bg-yellow-50 rounded text-yellow-600" title="Toggle Status">
                            {student.user?.isActive ? <ToggleLeft size={14}/> : <ToggleRight size={14}/>}
                          </button>
                          <button onClick={() => deleteStudent(student._id)} className="p-1.5 hover:bg-red-50 rounded text-red-500" title="Delete">
                            <Trash2 size={14}/>
                          </button>
                        </div>
                      </td>
                    </tr>))}
                </tbody>
              </table>
            </div>)}
          {pagination.pages > 1 && (<div className="flex justify-between items-center px-4 py-3 border-t">
              <p className="text-sm text-gray-500">Page {page} of {pagination.pages}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <Button size="sm" variant="outline" disabled={page === pagination.pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>)}
        </CardContent>
      </Card>

      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Student Profile</DialogTitle>
          </DialogHeader>
          {selectedStudent && (<div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedStudent.user?.avatar}/>
                  <AvatarFallback className="text-lg bg-purple-100 text-purple-700">
                    {selectedStudent.user?.name ? getInitials(selectedStudent.user.name) : '?'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-bold">{selectedStudent.user?.name}</h3>
                  <p className="text-gray-500">{selectedStudent.user?.email}</p>
                  <div className="flex gap-2 mt-1">
                    <Badge variant={selectedStudent.isPlaced ? 'success' : 'secondary'}>{selectedStudent.isPlaced ? 'Placed' : 'Seeking'}</Badge>
                    <Badge variant={selectedStudent.user?.isActive ? 'success' : 'destructive'}>{selectedStudent.user?.isActive ? 'Active' : 'Inactive'}</Badge>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-500">Roll No:</span> <span className="font-medium">{selectedStudent.rollNumber || '-'}</span></div>
                <div><span className="text-gray-500">Department:</span> <span className="font-medium">{selectedStudent.department || '-'}</span></div>
                <div><span className="text-gray-500">Batch:</span> <span className="font-medium">{selectedStudent.batch || '-'}</span></div>
                <div><span className="text-gray-500">Phone:</span> <span className="font-medium">{selectedStudent.phone || '-'}</span></div>
                <div><span className="text-gray-500">CGPA:</span> <span className="font-medium">{selectedStudent.education?.graduationDetails?.cgpa || '-'}</span></div>
                <div><span className="text-gray-500">Applications:</span> <span className="font-medium">{selectedStudent.totalApplications}</span></div>
              </div>
              {selectedStudent.skills?.length > 0 && (<div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedStudent.skills.map((s) => <Badge key={s.name} variant="secondary" className="text-xs">{s.name}</Badge>)}
                  </div>
                </div>)}
              {selectedStudent.resume?.url && (<a href={selectedStudent.resume.url} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline" className="w-full"><Download size={14} className="mr-2"/>Download Resume</Button>
                </a>)}
            </div>)}
        </DialogContent>
      </Dialog>
    </div>);
}
