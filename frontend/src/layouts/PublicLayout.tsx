import React, { useEffect, useState } from 'react';
import { Outlet, Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Landmark, Globe, ArrowRight, ShieldCheck, Menu, X, LogOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export const PublicLayout: React.FC = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change & scroll to top
  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  // Lock body scroll & handle Escape while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const isLanding = location.pathname === '/';

  const links = [
    { to: '/syllabus', label: t('syllabus') },
    { to: '/mock-tests', label: t('mockTests') },
    { to: '/pyq', label: t('pyq') },
    { to: '/aptitude', label: language === 'ta' ? 'திறனறிவு (25/25)' : 'Aptitude Hub' },
    { to: '/grammar', label: language === 'ta' ? 'ஆங்கில இலக்கணம் (150M)' : 'English Grammar' },
    { to: '/tamil-grammar', label: language === 'ta' ? 'தமிழ் இலக்கணம் (150M)' : 'Tamil Grammar' },
    { to: '/history-geography', label: language === 'ta' ? 'பொது அறிவுக் களம்' : 'GS Hub' },
    { to: '/chronology', label: language === 'ta' ? 'ஆண்டுகள் மாஸ்டர்' : 'Year Master' },
    { to: '/materials', label: t('materials') },
  ];

  const Brand = ({ small = false }: { small?: boolean }) => (
    <Link to="/" className="flex items-center gap-2 shrink-0">
      <div
        className={`${small ? 'w-7 h-7' : 'w-8 h-8'} rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0`}
      >
        <Landmark className="w-4 h-4" strokeWidth={1.75} />
      </div>
      <span className={`${small ? 'text-sm' : 'text-sm sm:text-base'} font-bold text-slate-900 tracking-tight whitespace-nowrap`}>
        TNPSC <span className="font-semibold text-indigo-700">Academy</span>
      </span>
    </Link>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-800 font-sans antialiased">
      {/* Header: sleek, ultra-clean and distraction-free */}
      <header
        className={`sticky top-0 z-50 transition-shadow duration-150 ${
          scrolled ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm' : 'bg-white border-b border-slate-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          <Brand />

          {/* Center Navigation: Completely clean/empty on Landing Page, cleanly visible on curriculum sub-pages */}
          {!isLanding && (
            <nav className="hidden xl:flex items-center gap-1 text-xs font-semibold text-slate-600">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-lg transition-colors duration-150 whitespace-nowrap ${
                      isActive ? 'bg-slate-100 text-slate-900' : 'hover:bg-slate-100/70 hover:text-slate-900'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
          )}

          {/* Right Action Area (Tablet / Desktop) */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              onClick={toggleLanguage}
              className="btn-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500" />
              <span>{language === 'ta' ? 'தமிழ்' : 'English'}</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className="btn-press bg-primary hover:bg-primary-hover text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 whitespace-nowrap"
                >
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
                <Link to="/login" className="text-xs font-semibold text-slate-700 hover:text-indigo-600 px-3 py-2 rounded-lg hover:bg-slate-50 transition">
                  {t('login')}
                </Link>
                <Link
                  to="/register"
                  className="btn-press bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition whitespace-nowrap"
                >
                  {t('register')}
                </Link>
              </div>
            )}

            {/* Tablet menu trigger for curriculum links when < xl */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Fast Action + Drawer Toggle */}
          <div className="flex items-center gap-1.5 sm:hidden">
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white active:bg-slate-50"
            >
              {language === 'ta' ? 'தமிழ்' : 'EN'}
            </button>
            <Link
              to={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login'}
              className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-semibold whitespace-nowrap"
            >
              {user ? (user.role === 'admin' ? 'Admin' : t('dashboard')) : t('login')}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 active:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Navigation Slide-Over Drawer */}
      <div
        className={`fixed inset-0 z-50 xl:hidden transition-opacity duration-200 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside
          className={`absolute right-0 top-0 h-[100dvh] w-72 max-w-[85vw] bg-white shadow-2xl border-l border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-out ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="h-14 sm:h-16 px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
            <Brand small />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
            <p className="px-3 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {language === 'ta' ? 'கற்றல் தொகுதிகள்' : 'Learning Modules'}
            </p>
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-800 border border-indigo-200/70'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2.5 pb-safe shrink-0">
            <button
              onClick={toggleLanguage}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700"
            >
              <Globe className="w-4 h-4 text-indigo-500" />
              <span>{language === 'ta' ? 'மொழி: தமிழ் (Switch to English)' : 'Language: English (தமிழில் மாற்றுக)'}</span>
            </button>

            {user ? (
              <div className="space-y-2">
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <span>{user.role === 'admin' ? 'Admin Portal' : t('dashboard')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                    navigate('/');
                  }}
                  className="w-full py-2 px-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('logout')}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-bold text-center"
                >
                  {t('login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 rounded-xl bg-primary text-white text-xs font-bold text-center"
                >
                  {t('register')}
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Main Body */}
      <main className="flex-1 min-w-0">
        <div key={location.pathname} className="animate-page">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative bg-white text-slate-600 border-t border-slate-200 text-xs overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-teal-500 to-amber-400" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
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
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Practice & Tests</h4>
              <ul className="space-y-2 text-[11px] text-slate-500">
                <li><Link to="/mock-tests" className="link-underline hover:text-rose-600 transition-colors">200Q Full CBT Mock Tests</Link></li>
                <li><Link to="/pyq" className="link-underline hover:text-amber-600 transition-colors">Solved Previous Year Papers</Link></li>
                <li><Link to="/aptitude" className="link-underline hover:text-emerald-600 transition-colors">Aptitude & Mental Ability Hub</Link></li>
                <li><Link to="/grammar" className="link-underline hover:text-indigo-700 transition-colors">English Grammar Mastery (150 Marks)</Link></li>
                <li><Link to="/chronology" className="link-underline hover:text-orange-600 transition-colors">Historical Chronology & Years</Link></li>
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
