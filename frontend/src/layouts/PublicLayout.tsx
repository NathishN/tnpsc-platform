import React, { useEffect, useState } from 'react';
import { Outlet, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, Globe, Menu, X, ArrowRight, ShieldCheck, Sparkles, Bot, Shield } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export const PublicLayout: React.FC = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const links = [
    { to: '/ai-tutor', label: language === 'ta' ? 'AI ஆசிரியர்' : 'AI Tutor', dot: 'bg-teal-500', isAi: true },
    { to: '/syllabus', label: t('syllabus'), dot: 'bg-violet-500' },
    { to: '/mock-tests', label: t('mockTests'), dot: 'bg-rose-500' },
    { to: '/pyq', label: t('pyq'), dot: 'bg-amber-500' },
    { to: '/aptitude', label: language === 'ta' ? 'திறனறிவு (25/25)' : 'Aptitude Hub', dot: 'bg-emerald-500' },
    { to: '/grammar', label: language === 'ta' ? 'ஆங்கில இலக்கணம் (150M)' : 'English Grammar', dot: 'bg-indigo-600' },
    { to: '/tamil-grammar', label: language === 'ta' ? 'தமிழ் இலக்கணம் (150M)' : 'Tamil Grammar', dot: 'bg-emerald-600' },
    { to: '/history-geography', label: language === 'ta' ? 'பொது அறிவுக் களம்' : 'GS Hub', dot: 'bg-amber-600' },
    { to: '/chronology', label: language === 'ta' ? 'ஆண்டுகள் மாஸ்டர்' : 'Year Master', dot: 'bg-orange-500' },
    { to: '/current-affairs', label: language === 'ta' ? 'நடப்பு நிகழ்வுகள்' : 'Current Affairs', dot: 'bg-blue-500' },
    { to: '/materials', label: t('materials'), dot: 'bg-sky-500' },
  ];

  const Brand = ({ small = false }: { small?: boolean }) => (
    <Link to="/" className="group flex items-center gap-2.5">
      <div
        className={`relative ${small ? 'w-8 h-8' : 'w-9 h-9'} rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 text-white flex items-center justify-center shadow-glow-indigo transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105`}
      >
        <GraduationCap className={small ? 'w-4 h-4' : 'w-5 h-5'} />
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
      </div>
      <span className={`${small ? 'text-sm' : 'text-base'} font-extrabold text-slate-900 tracking-tight`}>
        TNPSC<span className="font-medium text-indigo-600 ml-0.5">Academy</span>
      </span>
    </Link>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-800 font-sans antialiased">
      {/* Header: crisp solid translucent without GPU-heavy blur */}
      <header
        className={`sticky top-0 z-50 transition-shadow duration-150 ${
          scrolled ? 'bg-white/95 border-b border-slate-200 shadow-sm' : 'bg-white border-b border-slate-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Brand />

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 text-xs font-semibold text-slate-600">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors duration-200 ${
                    l.isAi
                      ? 'bg-teal-50 text-teal-800 border border-teal-200/80 hover:bg-teal-100 font-bold shadow-xs'
                      : isActive
                      ? 'bg-slate-100 text-slate-900'
                      : 'hover:bg-slate-100/70 hover:text-slate-900'
                  }`
                }
              >
                {l.isAi ? (
                  <Sparkles className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full ${l.dot} transition-transform duration-300 group-hover:scale-150`} />
                )}
                {l.label}
                {l.isAi && (
                  <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-teal-600 text-white font-extrabold tracking-wider">
                    AI
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Action Area */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              onClick={toggleLanguage}
              className="btn-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 text-xs font-medium"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500" />
              <span>{language === 'ta' ? 'தமிழ்' : 'English'}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="btn-press btn-shine bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-glow-indigo flex items-center gap-1.5"
                >
                  {user.role === 'admin' && <Shield className="w-3.5 h-3.5 text-amber-300" />}
                  <span>{user.role === 'admin' ? 'Admin Portal' : t('dashboard')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  className="text-xs text-slate-500 hover:text-rose-600 font-medium px-2 py-1 transition-colors"
                >
                  {t('logout')}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login?role=admin"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-indigo-700 hover:bg-slate-100/70 border border-transparent hover:border-slate-200 transition"
                  title="Admin Portal Login"
                >
                  <Shield className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Admin</span>
                </Link>
                <Link to="/login" className="link-underline text-xs font-semibold text-slate-700 hover:text-indigo-700 px-2 py-1.5">
                  {t('login')}
                </Link>
                <Link
                  to="/register"
                  className="btn-press btn-shine bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-glow-indigo"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={toggleLanguage}
              className="px-2 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 bg-white"
            >
              {language === 'ta' ? 'தமிழ்' : 'EN'}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 transition"
              aria-label="Toggle menu"
            >
              <span className={`block transition-transform duration-300 ${mobileMenuOpen ? 'rotate-90' : ''}`}>
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu (animated height) */}
        <div
          className={`md:hidden grid transition-all duration-300 ease-out ${
            mobileMenuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-3">
              <nav className="flex flex-col text-sm font-medium text-slate-700 stagger">
                {links.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`flex items-center gap-2.5 px-2 py-2 rounded-lg ${
                      l.isAi ? 'bg-teal-50 text-teal-800 font-bold' : 'hover:bg-slate-50'
                    }`}
                  >
                    {l.isAi ? <Sparkles className="w-4 h-4 text-teal-600" /> : <span className={`w-2 h-2 rounded-full ${l.dot}`} />}
                    <span>{l.label}</span>
                    {l.isAi && <span className="ml-auto text-[10px] bg-teal-600 text-white px-1.5 py-0.5 rounded font-black">AI</span>}
                  </Link>
                ))}
              </nav>
              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                {user ? (
                  <Link
                    to={user.role === 'admin' ? '/admin' : '/dashboard'}
                    className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-2 rounded-lg text-center font-semibold text-xs flex items-center justify-center gap-1.5"
                  >
                    {user.role === 'admin' ? 'Admin Portal' : t('dashboard')}
                  </Link>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <Link to="/login" className="w-full text-center py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg">
                        {t('login')}
                      </Link>
                      <Link
                        to="/login?role=admin"
                        className="w-full text-center py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg flex items-center justify-center gap-1"
                      >
                        <Shield className="w-3 h-3 text-indigo-600" />
                        <span>Admin</span>
                      </Link>
                    </div>
                    <Link
                      to="/register"
                      className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-2 rounded-lg text-center text-xs font-semibold"
                    >
                      {t('register')}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1">
        <div key={location.pathname} className="animate-page">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative bg-white text-slate-600 border-t border-slate-200 text-xs overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-teal-500 to-amber-400" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <Brand small />
              <p className="text-slate-500 leading-relaxed text-[11px]">
                {language === 'ta'
                  ? 'டிஎன்பிஎஸ்சி குரூப் 1, குரூப் 2/2A மற்றும் குரூப் 4 தேர்வுகளுக்கான முழுமையான, தரம் வாய்ந்த மாதிரித் தேர்வு தளம்.'
                  : 'Authentic preparation platform for TNPSC Group 1, Group 2 & 2A, and Group 4 examination aspirants.'}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Aligned with official commission syllabus</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Examinations</h4>
              <ul className="space-y-2 text-[11px] text-slate-500">
                <li><Link to="/syllabus" className="link-underline hover:text-indigo-700 transition-colors">Group 1 Services (Degree)</Link></li>
                <li><Link to="/syllabus" className="link-underline hover:text-indigo-700 transition-colors">Group 2 & 2A Services (Degree)</Link></li>
                <li><Link to="/syllabus" className="link-underline hover:text-indigo-700 transition-colors">Group 4 & VAO (SSLC)</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Practice & AI Suite</h4>
              <ul className="space-y-2 text-[11px] text-slate-500">
                <li><Link to="/ai-tutor" className="link-underline font-semibold text-teal-700 hover:text-teal-800 transition-colors flex items-center gap-1"><Sparkles className="w-3 h-3" /> 24/7 AI Study Mentor</Link></li>
                <li><Link to="/current-affairs" className="link-underline hover:text-blue-600 transition-colors">Current Affairs Intelligence</Link></li>
                <li><Link to="/mock-tests" className="link-underline hover:text-rose-600 transition-colors">200Q Full CBT Mock Tests</Link></li>
                <li><Link to="/pyq" className="link-underline hover:text-amber-600 transition-colors">Solved Previous Year Papers</Link></li>
                <li><Link to="/aptitude" className="link-underline hover:text-emerald-600 transition-colors">Aptitude & Mental Ability Hub</Link></li>
                <li><Link to="/grammar" className="link-underline hover:text-indigo-700 transition-colors">English Grammar Mastery (150 Marks)</Link></li>
                <li><Link to="/chronology" className="link-underline hover:text-orange-600 transition-colors">Historical Chronology & Years</Link></li>
                <li className="pt-1"><Link to="/login?role=admin" className="link-underline font-medium text-slate-400 hover:text-indigo-600 flex items-center gap-1"><Shield className="w-3 h-3" /> Faculty & Admin Portal</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Transparency</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                TNPSC Academy is an independent educational prep platform. Not affiliated with or endorsed by the Tamil Nadu Public Service Commission.
              </p>
              <p className="text-[10px] text-slate-400 pt-3">© {new Date().getFullYear()} TNPSC Academy. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
