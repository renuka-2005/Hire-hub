import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Eye, EyeOff, GraduationCap, UserPlus, ShieldCheck, User } from 'lucide-react';
import { register as registerAction } from '../../store/slices/authSlice';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('student');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    const result = await dispatch(registerAction({ ...data, role }));
    if (registerAction.fulfilled.match(result)) {
      const user = result.payload.user;
      toast.success('Account created successfully!');
      navigate(user.role === 'tpo' ? '/tpo/dashboard' : '/student/dashboard');
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  const departments = [
    'Computer Science and Engineering',
    'Information Technology',
    'Electronics and Communication Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical and Electronics Engineering',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-blue-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-navy-900 via-blue-700 to-teal-500 rounded-2xl shadow-xl shadow-blue-500/20 mb-3 border border-white/10">
            <GraduationCap className="text-white" size={30} />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Campus<span className="text-teal-400">Connect</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">Institutional Placement Portal</p>
        </div>

        <Card className="bg-white border-0 shadow-2xl rounded-2xl overflow-hidden">
          <CardHeader className="pb-3 pt-6 px-6 sm:px-8 border-b border-slate-100">
            <CardTitle className="text-xl font-bold text-center text-navy-950">Create Account</CardTitle>
            <CardDescription className="text-center text-xs text-slate-500">
              Select your role and enter your details
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5 px-6 sm:px-8 space-y-4">
            {/* Role Toggle */}
            <div className="flex rounded-xl border border-slate-200 p-1 bg-slate-50">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  role === 'student'
                    ? 'bg-white shadow-xs text-blue-600 border border-slate-200/60'
                    : 'text-slate-500 hover:text-navy-950'
                }`}
              >
                <User size={14} />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('tpo')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  role === 'tpo'
                    ? 'bg-white shadow-xs text-blue-600 border border-slate-200/60'
                    : 'text-slate-500 hover:text-navy-950'
                }`}
              >
                <ShieldCheck size={14} />
                <span>TPO Admin</span>
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
              <div className="space-y-1">
                <Label htmlFor="name" className="text-xs font-semibold text-slate-700">Full Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Aarav Patel"
                  {...register('name', { required: 'Name is required' })}
                  className={`h-9 text-xs sm:text-sm ${errors.name ? 'border-red-500' : 'border-slate-200'}`}
                />
                {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
              </div>

              <div className="space-y-1">
                <Label htmlFor="email" className="text-xs font-semibold text-slate-700">College Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@college.edu"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' },
                  })}
                  className={`h-9 text-xs sm:text-sm ${errors.email ? 'border-red-500' : 'border-slate-200'}`}
                />
                {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
              </div>

              {role === 'student' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="rollNumber" className="text-xs font-semibold text-slate-700">Roll Number</Label>
                      <Input
                        id="rollNumber"
                        placeholder="e.g. 22CS045"
                        {...register('rollNumber', { required: 'Roll number is required' })}
                        className={`h-9 text-xs sm:text-sm ${errors.rollNumber ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.rollNumber && <p className="text-[11px] text-red-500">{errors.rollNumber.message}</p>}
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="batch" className="text-xs font-semibold text-slate-700">Graduation Batch</Label>
                      <Input
                        id="batch"
                        type="number"
                        placeholder="2026"
                        defaultValue={2026}
                        {...register('batch', { required: 'Batch is required' })}
                        className="h-9 text-xs sm:text-sm border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="department" className="text-xs font-semibold text-slate-700">Department</Label>
                    <select
                      id="department"
                      defaultValue="Computer Science and Engineering"
                      {...register('department')}
                      className="w-full h-9 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-800 shadow-2xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="password" className="text-xs font-semibold text-slate-700">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      {...register('password', {
                        required: 'Password is required',
                        minLength: { value: 6, message: 'Min 6 chars' },
                      })}
                      className={`h-9 text-xs sm:text-sm pr-9 ${errors.password ? 'border-red-500' : 'border-slate-200'}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="confirmPassword" className="text-xs font-semibold text-slate-700">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    {...register('confirmPassword', { required: 'Confirm password' })}
                    className="h-9 text-xs sm:text-sm border-slate-200"
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-10 mt-2 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white font-semibold text-sm shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <UserPlus size={16} />
                    <span>Create {role === 'tpo' ? 'TPO' : 'Student'} Account</span>
                  </div>
                )}
              </Button>
            </form>

            <div className="pt-2 text-center text-xs text-slate-600">
              Already registered?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-800 font-semibold underline underline-offset-2">
                Sign in here
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs text-slate-400 hover:text-white transition">
            ← Back to Public Placement Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
