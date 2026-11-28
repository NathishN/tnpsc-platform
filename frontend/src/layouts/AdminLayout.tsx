import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldAlert, Users, HelpCircle, FileCheck2, FileText,
  Newspaper, AlertTriangle, ArrowLeft, Menu, X, LogOut,
  LayoutDashboard, Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageToggle } from '../components/LanguageToggle';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminNav = [
    { path: '/admin', icon: LayoutDashboard, labelEn: 'Overview & Metrics', labelTa: 'கண்ணோட்டம் & புள்ளிவிவரம்' },
    { path: '/admin/content', icon: FileText, labelEn: 'Content CMS & Versions', labelTa: 'பாட உள்ளடக்க மேலாண்மை (CMS)' },
    { path: '/admin/students', icon: Users, labelEn: 'Student Management', labelTa: 'மாணவர்கள் மேலாண்மை' },
    { path: '/admin/questions', icon: HelpCircle, labelEn: 'Question Bank (CRUD)', labelTa: 'வினா வங்கி மேலாண்மை' },
    { path: '/admin/mock-tests', icon: FileCheck2, labelEn: 'Mock Test Creator', labelTa: 'மாதிரித் தேர்வுகள் மேலாண்மை' },
    { path: '/admin/materials', icon: FileText, labelEn: 'Study Materials', labelTa: 'பாடக் குறிப்புகள் பதிவேற்றம்' },
    { path: '/admin/current-affairs', icon: Newspaper, labelEn: 'Current Affairs Publisher', labelTa: 'நடப்பு நிகழ்வுகள் வெளியீடு' },
    { path: '/admin/reported-questions', icon: AlertTriangle, labelEn: 'Reported Questions', labelTa: 'புகாரளிக்கப்பட்ட வினாக்கள்' },
  ];

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-800">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-slate-900 text-slate-200 flex flex-col justify-between transition-transform duration-300 ease-in-out border-r border-slate-800 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-amber-400" />
              <span className="font-black text-lg text-white">TNPSC Admin</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-4 py-3 bg-amber-500/10 border-b border-amber-500/20 text-xs text-amber-300 font-semibold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span>Administrator Control Center</span>
          </div>

          <nav className="p-3 space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{language === 'ta' ? item.labelTa : item.labelEn}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Switch to Student View</span>
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-950/20"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded text-slate-600 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="text-sm font-bold text-slate-700">
            TNPSC Group 4 Examination Management System
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle variant="navbar" />
            <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
              Admin: {user?.email}
            </span>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
