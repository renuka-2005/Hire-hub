import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Megaphone, Check } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';
export default function Announcements() {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const fetchAnnouncements = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/announcements?limit=50');
            setAnnouncements(data.data);
        }
        catch {
            toast.error('Failed to load announcements');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchAnnouncements();
    }, []);
    const markRead = async (id) => {
        try {
            await api.patch(`/announcements/${id}/read`);
            setAnnouncements((prev) => prev.map((a) => (a._id === id ? { ...a, isRead: true } : a)));
        }
        catch { }
    };
    return (<div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
        <p className="text-sm text-gray-500">Important updates and notices from the Placement Office</p>
      </div>

      {loading ? (<div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"/>
        </div>) : announcements.length === 0 ? (<Card className="border-0 shadow-sm">
          <CardContent className="text-center py-16 text-gray-500">
            <Megaphone size={40} className="mx-auto mb-3 text-gray-300"/>
            <p>No announcements yet.</p>
          </CardContent>
        </Card>) : (<div className="space-y-3">
          {announcements.map((ann) => (<Card key={ann._id} className={`border-0 shadow-sm ${!ann.isRead ? 'ring-2 ring-blue-100' : ''}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-gray-900 text-lg">{ann.title}</h3>
                    <Badge variant="info" className="capitalize text-xs">{ann.type}</Badge>
                    {ann.priority === 'high' && <Badge variant="destructive" className="text-xs">Urgent</Badge>}
                  </div>
                  {!ann.isRead && (<Button size="sm" variant="ghost" onClick={() => markRead(ann._id)} className="text-xs text-blue-600">
                      <Check size={14} className="mr-1"/> Mark Read
                    </Button>)}
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-line">{ann.content}</p>
                <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                  <span>Posted by {ann.postedBy?.name || 'TPO'}</span>
                  <span>·</span>
                  <span>{formatDate(ann.createdAt)}</span>
                </div>
              </CardContent>
            </Card>))}
        </div>)}
    </div>);
}
