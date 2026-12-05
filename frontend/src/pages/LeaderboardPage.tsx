import React, { useState, useEffect } from 'react';
import {
  Award, Flame, Trophy, Sparkles, Star, Target,
  BookOpen, Scale, RefreshCw, CheckCircle2, ShieldCheck
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { GamificationOverview, Achievement } from '../types';

export const LeaderboardPage: React.FC = () => {
  const { language } = useLanguage();
  const [data, setData] = useState<GamificationOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGamification = async () => {
      try {
        setLoading(true);
        const res = await api.getGamificationOverview();
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchGamification();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
      </div>
    );
  }

  const badges = data?.badges || [];
  const leaderboard = data?.leaderboard_preview || [];
  const xp = data?.xp_points || 100;
  const level = data?.level || 1;
  const nextLevelXp = data?.next_level_xp || 500;
  const streak = data?.study_streak_days || 1;

  const currentLevelBaseXp = (level - 1) * 500;
  const progressInLevel = Math.min(100, Math.max(0, ((xp - currentLevelBaseXp) / (nextLevelXp - currentLevelBaseXp)) * 100));

  const getBadgeIcon = (name: string) => {
    switch (name) {
      case 'Flame': return <Flame className="w-6 h-6 text-amber-500" />;
      case 'BookOpen': return <BookOpen className="w-6 h-6 text-blue-500" />;
      case 'Scale': return <Scale className="w-6 h-6 text-purple-500" />;
      case 'Target': return <Target className="w-6 h-6 text-rose-500" />;
      case 'Award': return <Award className="w-6 h-6 text-accent" />;
      default: return <Sparkles className="w-6 h-6 text-secondary" />;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-amber-50 rounded-2xl border border-amber-100 p-6 sm:p-8 shadow-premium flex flex-col md:flex-row md:items-center justify-between gap-6 animate-fade-up">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200/70 text-amber-900 text-xs font-semibold">
            <Trophy className="w-3.5 h-3.5 text-amber-700" />
            <span>TNPSC Academy Aspirants Honor Roll</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {language === 'ta' ? 'சாதனைப் பதக்கங்கள் & மாநிலத் தரவரிசை' : 'Badges & State-wide Leaderboard'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
            {language === 'ta'
              ? 'வினாடி-வினாக்கள், மாதிரித் தேர்வுகள் மற்றும் தொடர் கற்றல் மூலம் XP புள்ளிகளைப் பெற்று உங்கள் தயாரிப்பு நிலையை உயர்த்துங்கள்.'
              : 'Earn XP points through daily practice, tests, and unbroken study streaks to unlock subject badges and rise through the rankings.'}
          </p>
        </div>

        {/* User Level Card */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 w-full md:w-auto md:min-w-[240px] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500">Current Level</span>
              <div className="text-2xl font-black text-slate-900">Level {level}</div>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500">Total XP</span>
              <div className="text-lg font-black text-teal-700">{xp} XP</div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[10px] text-slate-500 font-bold mb-1">
              <span>Progress to Level {level + 1}</span>
              <span>{Math.round(progressInLevel)}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-500 rounded-full"
                style={{ width: `${progressInLevel}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Badges Showcase Grid */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              {language === 'ta' ? 'உங்கள் சாதனைப் பதக்கங்கள் (Achievement Badges)' : 'Achievement Badges'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Unlocked through milestones, streaks, and subject mastery.</p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-secondary-light text-secondary">
            {data?.unlocked_badges_count} / {data?.total_badges_count} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                b.is_unlocked
                  ? 'border-secondary/40 bg-secondary/5 shadow-subtle'
                  : 'border-slate-200 bg-slate-50/60 opacity-60'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                b.is_unlocked ? 'bg-white shadow-sm border border-secondary/20' : 'bg-slate-200'
              }`}>
                {getBadgeIcon(b.badge_icon)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    {language === 'ta' ? b.title_ta : b.title_en}
                  </h3>
                  {b.is_unlocked && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {language === 'ta' ? b.description_ta : b.description_en}
                </p>
                <span className="inline-block text-[10px] font-black uppercase text-accent bg-primary px-2 py-0.5 rounded-full mt-1">
                  +{b.xp_reward} XP
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* State-wide Leaderboard Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-lg font-black text-slate-900">
            {language === 'ta' ? 'மாநில அளவிலான முன்னணி மாணவர்கள்' : 'State-wide Aspirant Leaderboard'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Rankings calculated fairly on verified mock scores, study consistency, and XP.</p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3.5 text-center">Rank</th>
                <th className="p-3.5">Aspirant</th>
                <th className="p-3.5 text-center">Level</th>
                <th className="p-3.5 text-center">Streak</th>
                <th className="p-3.5 text-center">Accuracy</th>
                <th className="p-3.5 text-right">Total XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leaderboard.map((student) => {
                const isTop3 = student.rank <= 3;
                return (
                  <tr key={student.rank} className={`hover:bg-slate-50/50 ${isTop3 ? 'bg-amber-50/20' : ''}`}>
                    <td className="p-3.5 text-center font-black">
                      {student.rank === 1 && '🥇 1'}
                      {student.rank === 2 && '🥈 2'}
                      {student.rank === 3 && '🥉 3'}
                      {student.rank > 3 && `#${student.rank}`}
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">{student.student_name}</td>
                    <td className="p-3.5 text-center font-semibold text-slate-600">Level {student.level}</td>
                    <td className="p-3.5 text-center font-bold text-amber-600">
                      <span className="inline-flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5" />
                        <span>{student.study_streak_days}d</span>
                      </span>
                    </td>
                    <td className="p-3.5 text-center font-bold text-emerald-600">{student.accuracy_percentage}%</td>
                    <td className="p-3.5 text-right font-black text-primary">{student.xp_points} XP</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
