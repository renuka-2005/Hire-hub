import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Search, Trophy, Building2, GraduationCap } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import api from '../../lib/api';
import { getInitials } from '../../lib/utils';

export default function ExplorePlacements() {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [batch, setBatch] = useState('');
  const [typeTab, setTypeTab] = useState('on-campus');

  useEffect(() => {
    const fetchPlacements = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          limit: '60',
          type: typeTab,
          ...(search && { search }),
          ...(department && { department }),
          ...(batch && { batch }),
        });
        const { data } = await api.get(`/placements/verified?${params}`);
        setPlacements(data.data || []);
      } catch {
        toast.error('Failed to load placed students');
      } finally {
        setLoading(false);
      }
    };
    fetchPlacements();
  }, [search, department, batch, typeTab]);

  const departments = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Chemical', 'MBA', 'MCA'];

  const renderGrid = () => (
    loading ? (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    ) : placements.length === 0 ? (
      <Card className="border-0 shadow-sm">
        <CardContent className="text-center py-16 text-gray-500">
          <Trophy size={40} className="mx-auto mb-3 text-gray-300" />
          <p>No verified {typeTab} placement records found.</p>
        </CardContent>
      </Card>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {placements.map((p) => (
          <Card key={p._id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-11 w-11">
                  <AvatarImage src={p.student?.user?.avatar} />
                  <AvatarFallback className="bg-blue-100 text-blue-700 text-sm">
                    {p.student?.user?.name ? getInitials(p.student.user.name) : '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{p.student?.user?.name || 'Student'}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    <GraduationCap size={12} /> {p.student?.department || p.department || 'N/A'} {p.student?.batch ? `· ${p.student.batch}` : ''}
                  </p>
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                  <Building2 size={14} className="text-purple-600" />
                  <span>{p.company?.name || p.companyName}</span>
                </div>
                <p className="text-xs text-gray-600">{p.jobTitle}</p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-sm font-bold text-green-700">{p.package} LPA</span>
                <Badge variant="success" className="text-xs capitalize">Verified · {p.type}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Placed Students Directory</h1>
        <p className="text-sm text-gray-500">Only TPO-verified on-campus and off-campus placement records are displayed</p>
      </div>

      <Tabs value={typeTab} onValueChange={setTypeTab}>
        <TabsList>
          <TabsTrigger value="on-campus">On-Campus Placements</TabsTrigger>
          <TabsTrigger value="off-campus">Off-Campus Placements</TabsTrigger>
        </TabsList>

        <div className="flex flex-wrap gap-3 my-4">
          <div className="relative flex-1 min-w-48">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search by student, company, or role..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={batch} onChange={(e) => setBatch(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
            <option value="">All Batches</option>
            {[2024, 2025, 2026, 2027].map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        <TabsContent value="on-campus">{renderGrid()}</TabsContent>
        <TabsContent value="off-campus">{renderGrid()}</TabsContent>
      </Tabs>
    </div>
  );
}
