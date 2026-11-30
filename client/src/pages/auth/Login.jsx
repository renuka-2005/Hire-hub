import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Eye, EyeOff, GraduationCap, LogIn, Sparkles, ShieldCheck, User } from 'lucide-react';
import { login } from '../../store/slices/authSlice';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    const result = await dispatch(login(data));
    if (login.fulfilled.match(result)) {
      const user = result.payload.user;
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === 'tpo' ? '/tpo/dashboard' : '/student/dashboard');
    } else {
      toast.error(result.payload || 'Login failed');
    }
  };

  const fillCredentials = (email, password) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-blue-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Headline */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-tr from-navy-900 via-blue-700 to-teal-500 rounded-2xl shadow-xl shadow-blue-500/20 mb-3 border border-white/10">
            <GraduationCap className="text-white" size={30} />
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Campus<span className="text-teal-400">Connect</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">College Placement & Career Portal</p>
        </div>

        {/* Login Card */}
        <Card className="bg-white border-0 shadow-2xl rounded-2xl overflow-hidden">
          <CardHeader className="space-y-1 pb-4 pt-6 px-6 sm:px-8 border-b border-slate-100">
            <CardTitle className="text-xl font-bold text-center text-navy-950">Sign In</CardTitle>
            <CardDescription className="text-center text-xs text-slate-500">
              Access your personalized student or TPO dashboard
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6 px-6 sm:px-8 space-y-4">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold text-slate-700">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@college.edu"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' },
                  })}
                  className={`h-10 text-sm ${errors.email ? 'border-red-500' : 'border-slate-200'}`}
                />
                {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-700">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Min 6 characters' },
                    })}
                    className={`h-10 text-sm pr-10 ${errors.password ? 'border-red-500' : 'border-slate-200'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
              </div>

              <Button
                type="submit"
                className="w-full h-10 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white font-semibold text-sm shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Signing In...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <LogIn size={16} />
                    <span>Sign In</span>
                  </div>
                )}
              </Button>
            </form>

            {/* Quick Demo Credentials */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block text-center">
                Instant Demo Logins
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillCredentials('tpo@college.edu', 'Admin@123')}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-navy-50 hover:bg-navy-100 border border-navy-200 text-navy-900 text-xs font-medium transition"
                >
                  <ShieldCheck size={14} className="text-blue-600" />
                  <span>TPO Admin</span>
                </button>
                <button
                  type="button"
                  onClick={() => fillCredentials('aarav.patel@college.edu', 'Student@123')}
                  className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-900 text-xs font-medium transition"
                >
                  <User size={14} className="text-teal-600" />
                  <span>Student</span>
                </button>
              </div>
            </div>

            <div className="pt-2 text-center text-xs text-slate-600">
              New student?{' '}
              <Link to="/register" className="text-blue-600 hover:text-blue-800 font-semibold underline underline-offset-2">
                Register here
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
