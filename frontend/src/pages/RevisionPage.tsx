import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RotateCcw, Sparkles, Clock, CheckCircle2, AlertCircle,
  HelpCircle, PlayCircle, Award, RefreshCw, Star, Check
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { RevisionDashboardData, RevisionScheduleItem } from '../types';

export const RevisionPage: React.FC = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();

  const [data, setData] = useState<RevisionDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [recordingId, setRecordingId] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.getRevisionDashboard();
      setData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleRecordPerformance = async (scheduleId: string, rating: number) => {
    try {
      setRecordingId(scheduleId);
      await api.recordRevision(scheduleId, rating);
      await fetchDashboard();
    } catch (err: any) {
      alert(err.message || 'Failed to record revision');
    } finally {
      setRecordingId(null);
    }
  };

  const startRevisionQuiz = () => {
    navigate('/practice?mode=incorrect_retry');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
      </div>
    );
  }

  const dueItems = data?.due_items || [];
  const upcomingItems = data?.upcoming_items || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>SuperMemo SM-2 Spaced Repetition Algorithm</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            {language === 'ta' ? 'ஸ்மார்ட் இடைவெளித் திருப்புதல் (Smart Revision)' : 'Smart Spaced Repetition Engine'}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-xl">
            {language === 'ta'
              ? 'அறிவியல் பூர்வமான இடைவெளித் திருப்புதல் முறை மூலம் படித்த பாடங்களையும் தவறாக விடையளித்த வினாக்களையும் நீண்ட கால நினைவில் நிலைநிறுத்துங்கள்.'
              : 'Retain concepts and correct your mistakes with the scientifically proven SM-2 spaced repetition interval schedule.'}
          </p>
        </div>

        <button
          onClick={startRevisionQuiz}
          className="px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
        >
          <PlayCircle className="w-4 h-4 text-accent" />
          <span>{language === 'ta' ? 'திருப்புதல் வினாடி-வினா எழுதுக' : 'Start Revision Quiz'}</span>
        </button>
      </div>

      {/* 4 Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Due Today</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-3xl font-black text-amber-600">{data?.due_today_count ?? 0}</div>
          <p className="text-[11px] text-slate-400">Scheduled for today</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Overdue</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-3xl font-black text-rose-600">{data?.overdue_count ?? 0}</div>
          <p className="text-[11px] text-slate-400">High priority review</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Mastered</span>
            <Award className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-black text-emerald-600">{data?.mastered_count ?? 0}</div>
          <p className="text-[11px] text-slate-400">Mastery score &gt;= 80%</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Total Tracked</span>
            <Sparkles className="w-4 h-4 text-secondary" />
          </div>
          <div className="text-3xl font-black text-slate-900">{data?.total_scheduled ?? 0}</div>
          <p className="text-[11px] text-slate-400">Active revision items</p>
        </div>
      </div>

      {/* Due Today Queue */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              {language === 'ta' ? 'இன்றைய திருப்புதல் பட்டியல் (Due for Recall Today)' : 'Items Due for Recall Today'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Rate your memory recall confidence after reviewing to update next interval.</p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
            {dueItems.length} Pending
          </span>
        </div>

        {dueItems.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs flex flex-col items-center gap-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            <p className="font-bold text-slate-700">All caught up! No revisions due today.</p>
            <p className="text-slate-400">Practice questions in Practice Zone to add more revision triggers.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {dueItems.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-slate-200 hover:border-slate-300 transition space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {item.subject_name}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{item.topic_name}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Repetition #{item.repetition_number}</span>
                    <span>•</span>
                    <span className="font-bold text-primary">Mastery: {item.mastery_score}%</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600">
                    How well do you remember this concept?
                  </span>
                  <div className="grid grid-cols-3 sm:flex items-center gap-2">
                    <button
                      onClick={() => handleRecordPerformance(item.id, 1)}
                      disabled={recordingId === item.id}
                      className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-[11px] sm:text-xs font-bold text-center"
                    >
                      Hard (1d)
                    </button>
                    <button
                      onClick={() => handleRecordPerformance(item.id, 3)}
                      disabled={recordingId === item.id}
                      className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-[11px] sm:text-xs font-bold text-center"
                    >
                      Good ({item.interval_days * 2}d)
                    </button>
                    <button
                      onClick={() => handleRecordPerformance(item.id, 5)}
                      disabled={recordingId === item.id}
                      className="px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-[11px] sm:text-xs font-bold text-center"
                    >
                      Mastered ({item.interval_days * 3}d)
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Revisions Queue */}
      {upcomingItems.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-subtle p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Upcoming Scheduled Intervals</h2>
          <div className="divide-y divide-slate-100">
            {upcomingItems.map((item) => (
              <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs">
                <div>
                  <span className="font-bold text-slate-800">{item.topic_name}</span>
                  <span className="text-slate-400 ml-2">({item.subject_name})</span>
                </div>
                <div className="flex items-center gap-3 text-slate-500 font-mono">
                  <span>Interval: {item.interval_days} days</span>
                  <span className="text-primary font-bold">{item.next_revision_date.slice(0, 10)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
