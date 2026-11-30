import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus, Megaphone, Trash2, Edit } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog';
import { Switch } from '../../components/ui/switch';
import api from '../../lib/api';
import { formatDate } from '../../lib/utils';
const priorityColors = {
    low: 'bg-gray-100 text-gray-700',
    medium: 'bg-blue-100 text-blue-700',
    high: 'bg-red-100 text-red-700',
};
const typeColors = {
    general: 'bg-gray-100 text-gray-700',
    placement: 'bg-purple-100 text-purple-700',
    internship: 'bg-blue-100 text-blue-700',
    event: 'bg-green-100 text-green-700',
    deadline: 'bg-red-100 text-red-700',
    urgent: 'bg-orange-100 text-orange-700',
};
export default function ManageAnnouncements() {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [sendEmail, setSendEmail] = useState(false);
    const { register, handleSubmit, reset, setValue } = useForm();
    const fetchAnnouncements = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/announcements?limit=50');
            setAnnouncements(data.data);
        }
        catch {
            toast.error('Failed to load');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => { fetchAnnouncements(); }, []);
    const openForm = (ann) => {
        setEditing(ann || null);
        if (ann) {
            setValue('title', ann.title);
            setValue('content', ann.content);
            setValue('type', ann.type);
            setValue('priority', ann.priority);
        }
        else {
            reset();
        }
        setShowForm(true);
    };
    const onSubmit = async (formData) => {
        try {
            if (editing) {
                await api.put(`/announcements/${editing._id}`, formData);
                toast.success('Announcement updated');
            }
            else {
                await api.post('/announcements', { ...formData, sendEmail });
                toast.success('Announcement posted! Students notified.');
            }
            setShowForm(false);
            reset();
            fetchAnnouncements();
        }
        catch (err) {
            toast.error(err.response?.data?.message || 'Error');
        }
    };
    const deleteAnn = async (id) => {
        if (!confirm('Delete this announcement?'))
            return;
        try {
            await api.delete(`/announcements/${id}`);
            toast.success('Deleted');
            fetchAnnouncements();
        }
        catch {
            toast.error('Failed');
        }
    };
    return (<div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
          <p className="text-sm text-gray-500">Send notices to all students</p>
        </div>
        <Button onClick={() => openForm()} className="flex items-center gap-2"><Plus size={16}/> New Announcement</Button>
      </div>

      {loading ? (<div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"/></div>) : (<div className="space-y-3">
          {announcements.length === 0 ? (<Card className="border-0 shadow-sm"><CardContent className="text-center py-16 text-gray-500">
              <Megaphone size={40} className="mx-auto mb-3 text-gray-300"/>
              <p>No announcements yet</p>
            </CardContent></Card>) : announcements.map((ann) => (<Card key={ann._id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <h3 className="font-semibold text-gray-900">{ann.title}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${typeColors[ann.type] || typeColors.general}`}>{ann.type}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${priorityColors[ann.priority] || priorityColors.medium}`}>{ann.priority}</span>
                      {ann.emailSent && <Badge variant="info" className="text-xs">Email Sent</Badge>}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{ann.content}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      <span>By {ann.postedBy?.name}</span>
                      <span>·</span>
                      <span>{formatDate(ann.createdAt)}</span>
                      <span>·</span>
                      <span>{ann.readBy?.length || 0} read</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <button onClick={() => openForm(ann)} className="p-2 hover:bg-blue-50 rounded text-blue-600"><Edit size={14}/></button>
                    <button onClick={() => deleteAnn(ann._id)} className="p-2 hover:bg-red-50 rounded text-red-500"><Trash2 size={14}/></button>
                  </div>
                </div>
              </CardContent>
            </Card>))}
        </div>)}

      <Dialog open={showForm} onOpenChange={(o) => { setShowForm(o); if (!o) {
        reset();
        setEditing(null);
    } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} Announcement</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label>Title *</Label>
              <Input {...register('title', { required: true })} placeholder="Announcement title" className="mt-1"/>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Type</Label>
                <select {...register('type')} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  {['general', 'placement', 'internship', 'event', 'deadline', 'urgent'].map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                </select>
              </div>
              <div>
                <Label>Priority</Label>
                <select {...register('priority')} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div>
              <Label>Content *</Label>
              <Textarea {...register('content', { required: true })} placeholder="Announcement content..." rows={5} className="mt-1"/>
            </div>
            {!editing && (<div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-blue-900">Send email to all students</p>
                  <p className="text-xs text-blue-600">This will send an email notification</p>
                </div>
                <Switch checked={sendEmail} onCheckedChange={setSendEmail}/>
              </div>)}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">{editing ? 'Update' : 'Post Announcement'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>);
}
