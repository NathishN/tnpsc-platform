import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, AreaChart, Area
} from 'recharts';
import {
  TrendingUp, Target, RefreshCw, BookOpen, Clock, ShieldCheck, AlertTriangle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { DashboardStats, AdvancedAnalyticsData } from '../types';

export const AnalyticsPage: React.FC = () => {
  const { language } = useLanguage();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [aiInsights, setAiInsights] = useState<any>(null);
  const [advanced, setAdvanced] = useState<AdvancedAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [dashData, aiData, advData] = await Promise.all([
          api.getDashboardStats(),
          api.getAIInsights(),
          api.getAdvancedAnalytics(),
        ]);
        setStats(dashData);
        setAiInsights(aiData);
        setAdvanced(advData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle space-y-1.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Intelligent Student Analytics Engine</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
          {language === 'ta' ? 'தேர்வு முன்னேற்றப் பகுப்பாய்வு' : 'Comprehensive Performance Analytics'}
        </h1>
        <p className="text-xs sm:text-sm text-text-muted max-w-xl">
          {language === 'ta'
            ? 'உங்கள் துல்லியம், நேர மேலாண்மை, பாடத்திட்ட நிறைவு கணிப்பு மற்றும் தேர்வு தயார்நிலை.'
            : 'Track Exam Readiness Index, subject-wise study time, syllabus projections, and real attempt accuracy.'}
        </p>
      </div>

      {/* Exam Readiness Index & Syllabus Completion Projection */}
      {advanced && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-subtle space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-6 h-6 text-secondary shrink-0" />
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    {language === 'ta' ? 'தேர்வு தயார்நிலை குறியீடு' : 'TNPSC Exam Readiness Index'}
                  </h2>
                  <p className="text-xs text-slate-500">Weighted score across syllabus, accuracy, mocks, and revision</p>
                </div>
              </div>
              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 bg-slate-50 sm:bg-transparent p-3 sm:p-0 rounded-xl border sm:border-0 border-slate-100">
                <div className="text-2xl sm:text-3xl font-black text-primary">{advanced.readiness_score}%</div>
                <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary">
                  {advanced.readiness_band}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {advanced.pillars.map((p, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{p.label} ({p.weight}%)</span>
                    <span className="font-black text-primary">{p.score}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-secondary rounded-full transition-all"
                      style={{ width: `${Math.min(100, p.score)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">{p.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle space-y-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-black text-slate-900">Syllabus Projection</h2>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-100">
                <span className="text-[10px] font-bold uppercase text-indigo-700">Projected Completion Date</span>
                <div className="text-lg font-black text-indigo-950 mt-0.5">
                  {advanced.syllabus_projection.projected_completion_date}
                </div>
                <p className="text-[11px] text-indigo-700">
                  ~{advanced.syllabus_projection.estimated_days_to_complete} days at {advanced.syllabus_projection.daily_hours_assumed} hrs/day
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-500">Chapters Done</span>
                  <div className="text-base font-black text-slate-900">
                    {advanced.syllabus_projection.completed_chapters}/{advanced.syllabus_projection.total_chapters}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-[10px] font-bold uppercase text-amber-800">Unresolved Errors</span>
                  <div className="text-base font-black text-amber-950">
                    {advanced.mistake_health.unresolved_mistakes}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Performance Analyst Card */}
      {aiInsights && (
        <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-indigo-50 rounded-2xl border border-indigo-100 p-6 sm:p-8 shadow-premium space-y-4 animate-fade-up">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-teal-500" />
          <div className="flex items-center gap-2.5">
            <TrendingUp className="w-5 h-5 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">Performance Analyst Assessment</h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-tamil">
            {language === 'ta' ? aiInsights.overall_assessment_ta : aiInsights.overall_assessment}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Strong Mastery</span>
              <p className="text-xs font-semibold text-slate-900">
                {aiInsights.strong_areas?.length ? aiInsights.strong_areas.join(', ') : 'Attempt tests to identify strengths'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider">Attention Required</span>
              <p className="text-xs font-semibold text-slate-900">
                {aiInsights.critical_weak_areas?.length ? aiInsights.critical_weak_areas.join(', ') : 'No weak areas flagged yet'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-[10px] font-bold text-teal-800 uppercase tracking-wider">Recommended Daily Qs</span>
              <p className="text-xs font-semibold text-slate-900">{aiInsights.recommended_questions_count || 25} MCQs</p>
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Questions Solved */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-subtle space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Weekly Questions Practice Cadence</h3>
            <p className="text-xs text-text-muted">Daily question volume solved this week</p>
          </div>
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.weekly_activity || []}>
                <defs>
                  <linearGradient id="colorQ" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A085" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#16A085" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="day" stroke="#64748B" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#142B4A', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="questions" stroke="#16A085" strokeWidth={3} fillOpacity={1} fill="url(#colorQ)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Accuracy Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-subtle space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Subject Accuracy Radar</h3>
            <p className="text-xs text-text-muted">Target score threshold is 75% for selection</p>
          </div>
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.subject_accuracy || []} layout="vertical" margin={{ left: -8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" domain={[0, 100]} stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis type="category" dataKey="subject" width={92} stroke="#64748B" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#142B4A', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#142B4A" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subject-wise Time & Mastery Table */}
      {advanced && advanced.subject_matrix.length > 0 && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-subtle space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-secondary" />
            <h3 className="text-base font-black text-slate-900">Subject-wise Time Tracking & Mastery</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2.5 pr-4">Subject</th>
                  <th className="py-2.5 pr-4">Study Time</th>
                  <th className="py-2.5 pr-4">Chapters</th>
                  <th className="py-2.5 pr-4">Attempted</th>
                  <th className="py-2.5 pr-4">Accuracy</th>
                  <th className="py-2.5">Avg Pace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {advanced.subject_matrix.map((row) => (
                  <tr key={row.subject_id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-bold text-slate-900">
                      {language === 'ta' ? row.subject_ta : row.subject_en}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{row.study_time_minutes} min</td>
                    <td className="py-3 pr-4 text-slate-600">{row.chapters_completed}/{row.total_chapters}</td>
                    <td className="py-3 pr-4 text-slate-600">{row.questions_attempted}</td>
                    <td className="py-3 pr-4 font-bold text-secondary">{row.accuracy}%</td>
                    <td className="py-3 text-slate-600">{row.avg_seconds_per_question}s / Q</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
