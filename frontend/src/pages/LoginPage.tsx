import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { GraduationCap, Mail, Lock, ArrowRight, Sparkles, Shield, User, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const LoginPage: React.FC = () => {
  const { login, demoLogin, isLoading } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('role') === 'admin') {
      setEmail('admin@tnpscacademy.in');
      setPassword('Admin@123');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const loggedInUser = await login({ email, password });
      navigate(loggedInUser.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    }
  };

  const handleDemoStudent = async () => {
    setError(null);
    try {
      await demoLogin('student');
      navigate('/dashboard');
    } catch (err: any) {
      // Fallback: auto-fill standard credentials
      setEmail('student@tnpscacademy.in');
      setPassword('Student@123');
    }
  };

  const handleFillAdmin = () => {
    setEmail('admin@tnpscacademy.in');
    setPassword('Admin@123');
  };

  const handleFillStudent = () => {
    setEmail('student@tnpscacademy.in');
    setPassword('Student@123');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-3 sm:px-4 py-6 sm:py-12">
      <div className="max-w-md w-full space-y-5 sm:space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center mx-auto shadow-md">
            <GraduationCap className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-2xl font-black text-primary tracking-tight">
            {language === 'ta' ? 'உள்நுழைவு மையம்' : 'Sign in to TNPSC Academy'}
          </h2>
          <p className="text-xs text-text-muted">
            {language === 'ta' ? 'மாணவர் கட்டுப்பாட்டு பலகை அல்லது நிர்வாக போர்ட்டலை அணுகவும்' : 'Access your student dashboard or faculty admin portal'}
          </p>
        </div>

        {/* Quick Fill Credentials Banner */}
        <div className="bg-gradient-to-r from-indigo-50 via-teal-50 to-amber-50 p-4 rounded-2xl border border-indigo-100 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <div className="flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-indigo-600" />
              <span>Quick Login (1-Click Fill):</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Dev / Demo Mode</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleFillStudent}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-center gap-1.5 shadow-2xs hover:border-indigo-300 transition"
            >
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span>Demo Student</span>
            </button>
            <button
              type="button"
              onClick={handleFillAdmin}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-amber-200 text-xs font-bold text-amber-900 flex items-center justify-center gap-1.5 shadow-2xs hover:border-amber-400 transition"
            >
              <Shield className="w-3.5 h-3.5 text-amber-600" />
              <span>Demo Admin</span>
            </button>
          </div>
          <p className="text-[10px] text-slate-500 text-center">
            Student: <code className="text-indigo-600 font-bold">student@tnpscacademy.in</code> • Admin: <code className="text-amber-700 font-bold">admin@tnpscacademy.in</code>
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white p-5 sm:p-8 rounded-2xl shadow-subtle border border-slate-200/80 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {language === 'ta' ? 'மின்னஞ்சல் (Email)' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aspirant@tnpscacademy.in"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {language === 'ta' ? 'கடவுச்சொல் (Password)' : 'Password'}
                </label>
                <a href="#" className="text-xs text-secondary hover:underline font-medium">
                  {language === 'ta' ? 'மறந்துவிட்டதா?' : 'Forgot?'}
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-md transition flex items-center justify-center gap-2 mt-2"
            >
              <span>{isLoading ? 'Signing in...' : (language === 'ta' ? 'உள்நுழைய' : 'Sign In')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 text-xs text-slate-600">
            <span>{language === 'ta' ? 'புதிய மாணவரா?' : "Don't have an account?"} </span>
            <Link to="/register" className="text-secondary font-bold hover:underline">
              {language === 'ta' ? 'இப்போதே பதிவு செய்க' : 'Create Free Account'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
