import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, Users, ListChecks, ClipboardCheck, FileText,
  Newspaper, AlertTriangle, ArrowLeft, Menu, X, LogOut,
  LayoutGrid, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageToggle } from '../components/LanguageToggle';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState<boolean>(
    () => localStorage.getItem('tnpsc_admin_sidebar_hidden') === 'true'
  );

  const handleToggleSidebarHidden = () => {
    setSidebarHidden((prev) => {
      const next = !prev;
      localStorage.setItem('tnpsc_admin_sidebar_hidden', String(next));
      return next;
    });
  };

  const adminNav = [
    { path: '/admin', icon: LayoutGrid, labelEn: 'Overview & Metrics', labelTa: 'கண்ணோட்டம் & புள்ளிவிவரம்' },
    { path: '/admin/content', icon: FileText, labelEn: 'Content CMS & Versions', labelTa: 'பாட உள்ளடக்க மேலாண்மை (CMS)' },
    { path: '/admin/students', icon: Users, labelEn: 'Student Management', labelTa: 'மாணவர்கள் மேலாண்மை' },
    { path: '/admin/questions', icon: ListChecks, labelEn: 'Question Bank (CRUD)', labelTa: 'வினா வங்கி மேலாண்மை' },
    { path: '/admin/mock-tests', icon: ClipboardCheck, labelEn: 'Mock Test Creator', labelTa: 'மாதிரித் தேர்வுகள் மேலாண்மை' },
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
        className={`fixed top-0 left-0 z-50 h-screen bg-slate-900 text-slate-200 flex flex-col justify-between transition-all duration-200 ease-out border-r border-slate-800 shrink-0 ${
          sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64'
        } ${
          sidebarHidden
            ? 'lg:sticky lg:w-0 lg:translate-x-0 lg:overflow-hidden lg:border-r-0'
            : 'lg:sticky lg:w-64 lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full w-64 justify-between overflow-hidden">
          <div>
            <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-amber-400" strokeWidth={1.75} />
                <span className="font-bold text-base text-white tracking-tight">TNPSC Admin</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleToggleSidebarHidden}
                  className="hidden lg:inline-flex p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  title="Hide sidebar"
                  aria-label="Hide sidebar"
                >
                  <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white"
                  aria-label="Close sidebar"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="px-4 py-2.5 bg-slate-800/60 border-b border-slate-800 text-[11px] text-slate-300 font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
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
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-800 text-white font-semibold border-l-2 border-amber-400'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} strokeWidth={1.75} />
                    <span className="truncate">{language === 'ta' ? item.labelTa : item.labelEn}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-slate-800 space-y-2">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              <span>Switch to Student View</span>
            </Link>
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-950/30 transition-colors"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <button
              onClick={handleToggleSidebarHidden}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-medium transition-colors"
              title={sidebarHidden ? 'Show sidebar' : 'Hide sidebar'}
              aria-label={sidebarHidden ? 'Show sidebar' : 'Hide sidebar'}
            >
              {sidebarHidden ? (
                <>
                  <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
                  <span>Show Sidebar</span>
                </>
              ) : (
                <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
            <div className="text-sm font-bold text-slate-800">
              TNPSC Examination Management System
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle variant="navbar" />
            <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-md font-medium border border-slate-200">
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
