import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, Plus, Trash2, FileText, Save, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Progress } from '../../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import api from '../../lib/api';
export default function StudentProfile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingResume, setUploadingResume] = useState(false);
    const [newSkill, setNewSkill] = useState({ name: '', level: 'intermediate' });
    const [newProject, setNewProject] = useState({ title: '', description: '', techStack: '', link: '' });
    const fetchProfile = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/students/me');
            setProfile(data.data);
        }
        catch {
            toast.error('Failed to load profile');
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchProfile();
    }, []);
    const handleSave = async () => {
        setSaving(true);
        try {
            const { data } = await api.put('/students/me', profile);
            setProfile(data.data);
            toast.success('Profile updated!');
        }
        catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save');
        }
        finally {
            setSaving(false);
        }
    };
    const handleResumeUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const formData = new FormData();
        formData.append('resume', file);
        setUploadingResume(true);
        try {
            const { data } = await api.post('/students/me/resume', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setProfile((p) => ({ ...p, resume: data.data }));
            toast.success('Resume uploaded!');
            fetchProfile();
        }
        catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed');
        }
        finally {
            setUploadingResume(false);
        }
    };
    const addSkill = () => {
        if (!newSkill.name.trim())
            return;
        setProfile((p) => ({
            ...p,
            skills: [...(p.skills || []), newSkill],
        }));
        setNewSkill({ name: '', level: 'intermediate' });
    };
    const removeSkill = (idx) => {
        setProfile((p) => ({
            ...p,
            skills: p.skills.filter((_, i) => i !== idx),
        }));
    };
    const addProject = () => {
        if (!newProject.title.trim())
            return;
        setProfile((p) => ({
            ...p,
            projects: [
                ...(p.projects || []),
                {
                    ...newProject,
                    techStack: newProject.techStack.split(',').map((s) => s.trim()).filter(Boolean),
                },
            ],
        }));
        setNewProject({ title: '', description: '', techStack: '', link: '' });
    };
    const removeProject = (idx) => {
        setProfile((p) => ({
            ...p,
            projects: p.projects.filter((_, i) => i !== idx),
        }));
    };
    if (loading) {
        return (<div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"/>
      </div>);
    }
    const updateEdu = (section, field, value) => {
        setProfile((p) => ({
            ...p,
            education: {
                ...p.education,
                [section]: {
                    ...(p.education?.[section] || {}),
                    [field]: value,
                },
            },
        }));
    };
    return (<div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-sm text-gray-500">Keep your profile updated for recruiters</p>
        </div>
        <Button onClick={handleSave} disabled={saving} className="flex items-center gap-2">
          <Save size={16}/>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {/* Completeness */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Profile Completeness</span>
            <span className="text-sm font-bold text-blue-600">{profile?.profileCompleteness || 0}%</span>
          </div>
          <Progress value={profile?.profileCompleteness || 0} className="h-2.5"/>
        </CardContent>
      </Card>

      <Tabs defaultValue="personal">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="skills">Skills & Projects</TabsTrigger>
          <TabsTrigger value="resume">Resume & Links</TabsTrigger>
        </TabsList>

        <TabsContent value="personal">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Full Name</Label>
                  <Input value={profile?.user?.name || ''} disabled className="mt-1 bg-gray-50"/>
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={profile?.user?.email || ''} disabled className="mt-1 bg-gray-50"/>
                </div>
                <div>
                  <Label>Roll Number</Label>
                  <Input value={profile?.rollNumber || ''} onChange={(e) => setProfile({ ...profile, rollNumber: e.target.value })} className="mt-1"/>
                </div>
                <div>
                  <Label>Department</Label>
                  <Input value={profile?.department || ''} onChange={(e) => setProfile({ ...profile, department: e.target.value })} className="mt-1"/>
                </div>
                <div>
                  <Label>Batch Year</Label>
                  <Input type="number" value={profile?.batch || ''} onChange={(e) => setProfile({ ...profile, batch: Number(e.target.value) })} className="mt-1"/>
                </div>
                <div>
                  <Label>Semester</Label>
                  <Input type="number" value={profile?.semester || ''} onChange={(e) => setProfile({ ...profile, semester: Number(e.target.value) })} className="mt-1"/>
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={profile?.phone || ''} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+91 9876543210" className="mt-1"/>
                </div>
                <div>
                  <Label>Gender</Label>
                  <select value={profile?.gender || ''} onChange={(e) => setProfile({ ...profile, gender: e.target.value })} className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <Label>Bio</Label>
                  <Textarea value={profile?.bio || ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="Tell recruiters about yourself..." rows={3} className="mt-1"/>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="education">
          <div className="space-y-4">
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">Graduation Details</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label>Degree</Label>
                  <Input value={profile?.education?.graduationDetails?.degree || ''} onChange={(e) => updateEdu('graduationDetails', 'degree', e.target.value)} placeholder="B.Tech" className="mt-1"/>
                </div>
                <div>
                  <Label>CGPA</Label>
                  <Input type="number" step="0.01" value={profile?.education?.graduationDetails?.cgpa || ''} onChange={(e) => updateEdu('graduationDetails', 'cgpa', Number(e.target.value))} placeholder="8.5" className="mt-1"/>
                </div>
                <div>
                  <Label>Active Backlogs</Label>
                  <Input type="number" value={profile?.education?.graduationDetails?.backlogs ?? 0} onChange={(e) => updateEdu('graduationDetails', 'backlogs', Number(e.target.value))} className="mt-1"/>
                </div>
                <div>
                  <Label>Passing Year</Label>
                  <Input type="number" value={profile?.education?.graduationDetails?.yearOfPassing || ''} onChange={(e) => updateEdu('graduationDetails', 'yearOfPassing', Number(e.target.value))} placeholder="2025" className="mt-1"/>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">12th / Diploma Details</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Board / University</Label>
                  <Input value={profile?.education?.twelfthDetails?.board || ''} onChange={(e) => updateEdu('twelfthDetails', 'board', e.target.value)} placeholder="CBSE" className="mt-1"/>
                </div>
                <div>
                  <Label>Percentage (%)</Label>
                  <Input type="number" step="0.1" value={profile?.education?.twelfthDetails?.percentage || ''} onChange={(e) => updateEdu('twelfthDetails', 'percentage', Number(e.target.value))} className="mt-1"/>
                </div>
                <div>
                  <Label>Passing Year</Label>
                  <Input type="number" value={profile?.education?.twelfthDetails?.yearOfPassing || ''} onChange={(e) => updateEdu('twelfthDetails', 'yearOfPassing', Number(e.target.value))} className="mt-1"/>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">10th Details</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Board</Label>
                  <Input value={profile?.education?.tenthDetails?.board || ''} onChange={(e) => updateEdu('tenthDetails', 'board', e.target.value)} placeholder="CBSE" className="mt-1"/>
                </div>
                <div>
                  <Label>Percentage (%)</Label>
                  <Input type="number" step="0.1" value={profile?.education?.tenthDetails?.percentage || ''} onChange={(e) => updateEdu('tenthDetails', 'percentage', Number(e.target.value))} className="mt-1"/>
                </div>
                <div>
                  <Label>Passing Year</Label>
                  <Input type="number" value={profile?.education?.tenthDetails?.yearOfPassing || ''} onChange={(e) => updateEdu('tenthDetails', 'yearOfPassing', Number(e.target.value))} className="mt-1"/>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="skills">
          <div className="space-y-4">
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">Skills</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input placeholder="e.g. React.js" value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}/>
                  <select value={newSkill.level} onChange={(e) => setNewSkill({ ...newSkill, level: e.target.value })} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <Button type="button" onClick={addSkill}><Plus size={16}/></Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile?.skills?.map((s, i) => (<Badge key={i} variant="secondary" className="px-3 py-1 flex items-center gap-2">
                      <span>{s.name} ({s.level})</span>
                      <button type="button" onClick={() => removeSkill(i)} className="text-gray-400 hover:text-red-500">×</button>
                    </Badge>))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">Projects</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-gray-50 rounded-lg">
                  <Input placeholder="Project Title" value={newProject.title} onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}/>
                  <Input placeholder="Tech Stack (comma separated)" value={newProject.techStack} onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}/>
                  <Input placeholder="Live / GitHub Link" value={newProject.link} onChange={(e) => setNewProject({ ...newProject, link: e.target.value })} className="md:col-span-2"/>
                  <Textarea placeholder="Description" value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} className="md:col-span-2" rows={2}/>
                  <Button type="button" onClick={addProject} variant="outline" className="md:col-span-2"><Plus size={14} className="mr-1"/> Add Project</Button>
                </div>
                <div className="space-y-3">
                  {profile?.projects?.map((proj, i) => (<div key={i} className="p-3 border rounded-lg flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-sm">{proj.title}</h4>
                        {proj.description && <p className="text-xs text-gray-600 mt-1">{proj.description}</p>}
                        {proj.techStack?.length > 0 && (<div className="flex gap-1 mt-2 flex-wrap">
                            {proj.techStack.map((t) => <Badge key={t} variant="outline" className="text-xs">{t}</Badge>)}
                          </div>)}
                      </div>
                      <button type="button" onClick={() => removeProject(i)} className="text-red-500 p-1"><Trash2 size={14}/></button>
                    </div>))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="resume">
          <div className="space-y-4">
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">Resume</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {profile?.resume?.url ? (<div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="text-green-600" size={24}/>
                      <div>
                        <p className="text-sm font-medium text-green-900">Resume Uploaded</p>
                        <p className="text-xs text-green-700">Ready for job applications</p>
                      </div>
                    </div>
                    <a href={profile.resume.url} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="outline"><ExternalLink size={14} className="mr-1"/> View</Button>
                    </a>
                  </div>) : (<p className="text-sm text-gray-500">No resume uploaded yet.</p>)}
                <div>
                  <Label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium">
                    <Upload size={16}/>
                    {uploadingResume ? 'Uploading...' : 'Upload Resume (PDF/DOCX)'}
                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleResumeUpload} className="hidden" disabled={uploadingResume}/>
                  </Label>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base">Social & Portfolio Links</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>LinkedIn</Label>
                  <Input value={profile?.socialLinks?.linkedin || ''} onChange={(e) => setProfile({ ...profile, socialLinks: { ...profile?.socialLinks, linkedin: e.target.value } })} placeholder="https://linkedin.com/in/..." className="mt-1"/>
                </div>
                <div>
                  <Label>GitHub</Label>
                  <Input value={profile?.socialLinks?.github || ''} onChange={(e) => setProfile({ ...profile, socialLinks: { ...profile?.socialLinks, github: e.target.value } })} placeholder="https://github.com/..." className="mt-1"/>
                </div>
                <div>
                  <Label>Portfolio Website</Label>
                  <Input value={profile?.socialLinks?.portfolio || ''} onChange={(e) => setProfile({ ...profile, socialLinks: { ...profile?.socialLinks, portfolio: e.target.value } })} placeholder="https://..." className="mt-1"/>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>);
}
