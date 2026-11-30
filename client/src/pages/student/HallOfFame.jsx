import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Award, Trophy, Sparkles, ExternalLink, Link2 } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import api from '../../lib/api';
import { formatDate, getInitials } from '../../lib/utils';
import { ACHIEVEMENT_CATEGORIES } from './MyAchievements';

export default function HallOfFame() {
  const [achievements, setAchievements] = useState([]);
  const [topPlacements, setTopPlacements] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHallOfFame = async () => {
      setLoading(true);
      try {
        const achParams = new URLSearchParams({
          isVerified: 'true',
          isPublic: 'true',
          limit: '48',
          ...(categoryFilter && { category: categoryFilter }),
        });
        const [achRes, placeRes] = await Promise.all([
          api.get(`/achievements?${achParams}`),
          api.get('/placements/verified?limit=6'),
        ]);
        setAchievements(achRes.data.data || []);
        setTopPlacements(placeRes.data.data || []);
      } catch {
        toast.error('Failed to load Hall of Fame');
      } finally {
        setLoading(false);
      }
    };
    fetchHallOfFame();
  }, [categoryFilter]);

  return (
    <div className="space-y-8">
      <div className="gradient-bg rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3">
          <Sparkles size={28} />
          <div>
            <h1 className="text-2xl font-bold">CampusConnect Hall of Fame</h1>
            <p className="text-purple-200 text-sm">Celebrating TPO-verified student achievements and top campus placements</p>
          </div>
        </div>
      </div>

      {/* Top Placements */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Trophy className="text-amber-500" size={20} /> Top Verified Placements
        </h2>
        {loading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
        ) : topPlacements.length === 0 ? (
          <Card className="border-0 shadow-sm"><CardContent className="text-center py-10 text-gray-500 text-sm">No verified placements yet.</CardContent></Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topPlacements.map((p, idx) => (
              <Card key={p._id} className="border-0 shadow-sm">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant={idx === 0 ? 'warning' : 'secondary'} className="text-xs">#{idx + 1} Top Offer</Badge>
                    <span className="text-sm font-bold text-green-700">{p.package} LPA</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={p.student?.user?.avatar} />
                      <AvatarFallback className="bg-amber-100 text-amber-700 text-xs">
                        {p.student?.user?.name ? getInitials(p.student.user.name) : '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{p.student?.user?.name}</p>
                      <p className="text-xs text-gray-500">{p.company?.name || p.companyName} · {p.jobTitle}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Verified Achievements */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Award className="text-purple-600" size={20} /> Verified Student Achievements
          </h2>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
            <option value="">All Categories</option>
            {ACHIEVEMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-8"><div className="w-6 h-6 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
        ) : achievements.length === 0 ? (
          <Card className="border-0 shadow-sm"><CardContent className="text-center py-10 text-gray-500 text-sm">No verified achievements in this category yet.</CardContent></Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {achievements.map((ach) => (
              <Card key={ach._id} className="border-0 shadow-sm">
                <CardContent className="p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={ach.student?.user?.avatar} />
                        <AvatarFallback className="bg-purple-100 text-purple-700 text-xs">
                          {ach.student?.user?.name ? getInitials(ach.student.user.name) : '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">{ach.title}</h3>
                        <p className="text-xs text-gray-500">{ach.student?.user?.name}</p>
                      </div>
                    </div>
                    <Badge variant="success" className="text-xs">{ach.category}</Badge>
                  </div>
                  {(ach.competitionName || ach.rank) && (
                    <p className="text-xs text-purple-700 font-medium">
                      {ach.competitionName}{ach.rank ? ` · Rank: ${ach.rank}` : ''}
                    </p>
                  )}
                  {ach.description && <p className="text-xs text-gray-600">{ach.description}</p>}
                  <div className="flex items-center justify-between pt-2 border-t text-xs text-gray-400">
                    <span>{ach.date ? formatDate(ach.date) : formatDate(ach.createdAt)}</span>
                    <div className="flex items-center gap-3">
                      {ach.verificationLink && (
                        <a href={ach.verificationLink} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline flex items-center gap-1">
                          <Link2 size={12} /> Verify
                        </a>
                      )}
                      {ach.proofUrl && (
                        <a href={ach.proofUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                          <ExternalLink size={12} /> Certificate
                        </a>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
