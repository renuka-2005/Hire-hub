import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import api from '../../lib/api';
import { timeAgo } from '../../lib/utils';
import { setUnreadCount, decrementUnread, clearUnread } from '../../store/slices/notificationSlice';
export default function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const dispatch = useDispatch();
    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/notifications?limit=50');
            setNotifications(data.data);
            dispatch(setUnreadCount(data.unreadCount));
        }
        catch {
            toast.error('Failed to load notifications');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchNotifications();
    }, []);
    const markAsRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
            dispatch(decrementUnread());
        }
        catch { }
    };
    const markAllRead = async () => {
        try {
            await api.patch('/notifications/mark-all-read');
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            dispatch(clearUnread());
            toast.success('All marked as read');
        }
        catch { }
    };
    const deleteNotification = async (id) => {
        try {
            await api.delete(`/notifications/${id}`);
            setNotifications((prev) => prev.filter((n) => n._id !== id));
        }
        catch { }
    };
    return (<div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-500">Stay updated with your placement activities</p>
        </div>
        {notifications.some((n) => !n.isRead) && (<Button size="sm" variant="outline" onClick={markAllRead} className="flex items-center gap-1">
            <CheckCheck size={14}/> Mark All Read
          </Button>)}
      </div>

      {loading ? (<div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"/>
        </div>) : notifications.length === 0 ? (<Card className="border-0 shadow-sm">
          <CardContent className="text-center py-16 text-gray-500">
            <Bell size={40} className="mx-auto mb-3 text-gray-300"/>
            <p>No notifications yet.</p>
          </CardContent>
        </Card>) : (<div className="space-y-2">
          {notifications.map((n) => (<Card key={n._id} className={`border-0 shadow-sm ${!n.isRead ? 'bg-blue-50/50 border-l-4 border-l-blue-500' : ''}`}>
              <CardContent className="p-4 flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => !n.isRead && markAsRead(n._id)}>
                  <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
                <button onClick={() => deleteNotification(n._id)} className="text-gray-400 hover:text-red-500 p-1">
                  <Trash2 size={14}/>
                </button>
              </CardContent>
            </Card>))}
        </div>)}
    </div>);
}
