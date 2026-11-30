import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Award, Trash2, Link2, ExternalLink } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar';
import api from '../../lib/api';
import { formatDate, getInitials } from '../../lib/utils';

export default function ManageAchievements() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ isVerified: '' });
  const [selected, setSelected] = useState(null);
  const [verifyData, setVerifyData] = useState({ isVerified: true, rejectionReason: '' });
  const [verifying, setVerifying] = useState(false);

  const fetchAchievements = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50', ...(filter.isVerified && { isVerified: filter.isVerified }) });
      const { data } = await api.get(`/achievements?${params}`);
      setAchievements(data.data);
    } catch {
      toast.error('Failed to load achievements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, [filter]);

  const verify = async () => {
    setVerifying(true);
    try {
      await api.patch(`/achievements/${selected._id}/verify`, verifyData);
      toast.success(verifyData.isVerified ? 'Achievement verified & published to Hall of Fame!' : 'Rejected');
      setSelected(null);
      fetchAchievements();
    } catch {
      toast.error('Failed');
    } finally {
      setVerifying(false);
    }
  };

  const deleteAch = async (id) => {
    if (!confirm('Delete this achievement?')) return;
    try {
      await api.delete(`/achievements/${id}`);
      toast.success('Deleted');
      fetchAchievements();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Achievements</h1>
          <p className="text-sm text-gray-500">Verify student achievements before publication to Hall of Fame</p>
        </div>
        <select value={filter.isVerified} onChange={(e) => setFilter({ isVerified: e.target.value })} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All</option>
          <option value="false">Pending Verification</option>
          <option value="true">Verified</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.length === 0 ? (
            <div className="col-span-2 text-center py-16 text-gray-500"><Award size={40} className="mx-auto mb-3 text-gray-300" /><p>No achievements found</p></div>
          ) : achievements.map((ach) => (
            <Card key={ach._id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <Avatar className="h-9 w-9 flex-shrink-0">
                      <AvatarImage src={ach.student?.user?.avatar} />
                      <AvatarFallback className="text-xs bg-purple-100 text-purple-700">{ach.student?.user?.name ? getInitials(ach.student.user.name) : '?'}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-gray-900">{ach.title}</h3>
                        <Badge variant="info" className="text-xs">{ach.category}</Badge>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{ach.student?.user?.name} · {ach.student?.department}</p>
                      {(ach.competitionName || ach.rank) && (
                        <p className="text-xs text-purple-700 font-medium mt-1">
                          {ach.competitionName}{ach.rank ? ` · Rank: ${ach.rank}` : ''}
                        </p>
                      )}
                      {ach.description && <p className="text-xs text-gray-600 mt-1 line-clamp-2">{ach.description}</p>}
                      {ach.date && <p className="text-xs text-gray-400 mt-1">{formatDate(ach.date)}</p>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <Badge variant={ach.isVerified ? 'success' : ach.isRejected ? 'destructive' : 'warning'} className="text-xs">
                      {ach.isVerified ? 'Verified' : ach.isRejected ? 'Rejected' : 'Pending'}
                    </Badge>
                    <div className="flex gap-1.5 items-center">
                      {!ach.isVerified && !ach.isRejected && (
                        <button onClick={() => { setSelected(ach); setVerifyData({ isVerified: true, rejectionReason: '' }); }} className="text-xs px-2.5 py-1 bg-green-50 text-green-700 rounded hover:bg-green-100">Verify</button>
                      )}
                      {ach.verificationLink && (
                        <a href={ach.verificationLink} target="_blank" rel="noopener noreferrer" className="text-xs px-2 py-1 bg-purple-50 text-purple-700 rounded hover:bg-purple-100 flex items-center gap-1"><Link2 size={10} />Link</a>
                      )}
                      {ach.proofUrl && (
                        <a href={ach.proofUrl} target="_blank" rel="noopener noreferrer" className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 flex items-center gap-1"><ExternalLink size={10} />Proof</a>
                      )}
                      <button onClick={() => deleteAch(ach._id)} className="p-1 hover:bg-red-50 rounded text-red-500"><Trash2 size={12} /></button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Verify Achievement</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg text-sm space-y-1">
                <p><strong>{selected.title}</strong> ({selected.category})</p>
                <p className="text-gray-500">by {selected.student?.user?.name}</p>
                {selected.competitionName && <p>Competition: {selected.competitionName}</p>}
                {selected.rank && <p>Rank: {selected.rank}</p>}
                {selected.description && <p className="text-gray-600">{selected.description}</p>}
                {selected.verificationLink && (
                  <a href={selected.verificationLink} target="_blank" rel="noopener noreferrer" className="text-xs text-purple-600 hover:underline block">
                    Open Verification Link
                  </a>
                )}
                {selected.proofUrl && (
                  <a href={selected.proofUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline block">
                    View Uploaded Proof
                  </a>
                )}
              </div>
              <div>
                <Label>Decision</Label>
                <div className="flex gap-3 mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={verifyData.isVerified} onChange={() => setVerifyData((d) => ({ ...d, isVerified: true }))} />
                    <span className="text-sm text-green-700 font-medium">Verify & Publish</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={!verifyData.isVerified} onChange={() => setVerifyData((d) => ({ ...d, isVerified: false }))} />
                    <span className="text-sm text-red-700 font-medium">Reject</span>
                  </label>
                </div>
              </div>
              {!verifyData.isVerified && (
                <div>
                  <Label>Reason</Label>
                  <Textarea value={verifyData.rejectionReason} onChange={(e) => setVerifyData((d) => ({ ...d, rejectionReason: e.target.value }))} placeholder="Rejection reason..." className="mt-1" />
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
            <Button onClick={verify} disabled={verifying}>{verifying ? 'Processing...' : 'Submit Decision'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
