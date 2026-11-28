import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, ArrowRight, Sparkles, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export const LoginPage: React.FC = () => {
  const { login, demoLogin, isLoading } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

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
      setError(err.message || 'Demo login is not enabled in this environment');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-primary text-white flex items-center justify-center mx-auto shadow-md">
            <GraduationCap className="w-8 h-8 text-accent" />
          </div>
          <h2 className="text-2xl font-black text-primary tracking-tight">
            {language === 'ta' ? 'மாணவர் உள்நுழைவு' : 'Sign in to TNPSC Academy'}
          </h2>
          <p className="text-xs text-text-muted">
            {language === 'ta' ? 'உங்கள் குரூப் 4 கற்றல் பயணத்தைத் தொடருங்கள்' : 'Access your personalized dashboard & mock tests'}
          </p>
        </div>

        {/* Optional Student Demo Access (development only when enabled on server) */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Sparkles className="w-4 h-4 text-accent fill-accent" />
            <span>{language === 'ta' ? 'மாதிரி மாணவர் அணுகல்:' : 'Student Demo Access (Dev Only):'}</span>
          </div>
          <button
            type="button"
            onClick={handleDemoStudent}
            disabled={isLoading}
            className="w-full px-3 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-primary flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            <User className="w-3.5 h-3.5 text-secondary" />
            <span>Demo Student</span>
          </button>
          <p className="text-[11px] text-slate-500 flex items-center gap-1">
            <Shield className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Administrators must sign in below using verified credentials.</span>
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white p-8 rounded-2xl shadow-subtle border border-slate-200/80 space-y-5">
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
