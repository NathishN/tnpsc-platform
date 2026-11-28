import React, { useState, useEffect } from 'react';
import {
  Calendar, Clock, Target, CheckCircle2, Circle, Sparkles,
  RefreshCw, Flag, TrendingUp
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { StudyPlan } from '../types';

export const StudyPlannerPage: React.FC = () => {
  const { language } = useLanguage();
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState(true);

  const [dailyHours, setDailyHours] = useState<number>(4.0);
  const [targetDate, setTargetDate] = useState<string>('2027-02-15');
  const [targetExam, setTargetExam] = useState<string>('TNPSC Group 4 & VAO');
  const [generating, setGenerating] = useState<boolean>(false);
  const [rebalancing, setRebalancing] = useState<boolean>(false);

  const fetchPlan = async () => {
    try {
      setLoading(true);
      const data = await api.getStudyPlan();
      setPlan(data);
      if (data) {
        setDailyHours(data.daily_hours || 4.0);
        if (data.target_date) setTargetDate(data.target_date);
        if (data.target_exam) setTargetExam(data.target_exam);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const handleGenerateNewPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGenerating(true);
      const newPlan = await api.generateStudyPlan({
        daily_hours: dailyHours,
        target_exam: targetExam,
        target_date: targetDate,
        strong_subjects: ['General Tamil'],
        weak_subjects: ['Indian Polity', 'Aptitude'],
      });
      setPlan(newPlan);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleAutoRebalance = async () => {
    try {
      setRebalancing(true);
      const newPlan = await api.rebalanceStudyPlan();
      setPlan(newPlan);
    } catch (err) {
      console.error(err);
    } finally {
      setRebalancing(false);
    }
  };

  const handleToggleSlot = async (dayIdx: number, slotIdx: number) => {
    try {
      const updated = await api.togglePlannerTask(dayIdx, slotIdx);
      setPlan(updated);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
      </div>
    );
  }

  const breakdown = plan?.schedule?.daily_breakdown || {
    tamil_hours: 1.8,
    general_studies_hours: 1.4,
    aptitude_hours: 0.8,
  };
  const daysRemaining = plan?.schedule?.days_remaining;
  const studyPhase: string = plan?.schedule?.study_phase || 'foundation';
  const adherence: number = plan?.schedule?.adherence_percentage || 0;
  const milestones: any[] = plan?.schedule?.milestones || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
            <Calendar className="w-3.5 h-3.5" />
            <span>Adaptive Daily Schedule & Milestones</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            {language === 'ta' ? 'ஸ்மார்ட் படிப்புத் திட்டம்' : 'Smart Examination Study Planner'}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-xl">
            {language === 'ta'
              ? 'உங்கள் தினசரி படிப்பு நேரம் மற்றும் தேர்வு மதிப்பீடுகளுக்கு ஏற்ப மாற்றியமைக்கப்படும் அட்டவணை.'
              : 'Adaptive timetable balanced around your target exam date, daily study hours, and weak subjects.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {daysRemaining !== null && daysRemaining !== undefined && (
            <div className="px-4 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-center">
              <div className="text-xl font-black text-indigo-900">{daysRemaining}</div>
              <div className="text-[10px] font-bold uppercase text-indigo-700">Days Left</div>
            </div>
          )}
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
            <div className="text-xl font-black text-emerald-900">{adherence}%</div>
            <div className="text-[10px] font-bold uppercase text-emerald-700">Weekly Adherence</div>
          </div>
          <button
            onClick={handleAutoRebalance}
            disabled={rebalancing}
            className="px-4 py-3 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold shadow-sm transition flex items-center gap-1.5"
          >
            {rebalancing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
            <span>{language === 'ta' ? 'செயல்திறன் அடிப்படையில் சீரமை' : 'Auto-Rebalance from Performance'}</span>
          </button>
        </div>
      </div>

      {/* Configuration & Daily Hours Adjuster */}
      <form
        onSubmit={handleGenerateNewPlan}
        className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-subtle grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Target Examination</label>
          <input
            type="text"
            value={targetExam}
            onChange={(e) => setTargetExam(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-secondary/50"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Daily Available Hours</label>
          <select
            value={dailyHours}
            onChange={(e) => setDailyHours(parseFloat(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-secondary/50"
          >
            <option value={2}>2 Hours / Day (Working Aspirants)</option>
            <option value={4}>4 Hours / Day (Standard Plan)</option>
            <option value={6}>6 Hours / Day (Dedicated Prep)</option>
            <option value={8}>8+ Hours / Day (Full-Time Intensive)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Target Exam Date</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-secondary/50"
          />
        </div>

        <button
          type="submit"
          disabled={generating}
          className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-1.5"
        >
          {generating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-accent" />}
          <span>Update Plan</span>
        </button>
      </form>

      {/* Daily Time Split Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-secondary-light/40 border border-secondary/20 space-y-1">
          <span className="text-[11px] font-black uppercase text-secondary tracking-wider">
            General Tamil Focus
          </span>
          <div className="text-2xl font-black text-secondary">
            {breakdown.tamil_hours} <span className="text-xs font-medium">Hours Daily</span>
          </div>
          <p className="text-[11px] text-slate-600">Grammar, Thirukkural & Tamil Literature</p>
        </div>

        <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
          <span className="text-[11px] font-black uppercase text-blue-700 tracking-wider">
            General Studies
          </span>
          <div className="text-2xl font-black text-blue-900">
            {breakdown.general_studies_hours} <span className="text-xs font-medium">Hours Daily</span>
          </div>
          <p className="text-[11px] text-slate-600">Polity, History, TN Admin & Science</p>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
          <span className="text-[11px] font-black uppercase text-amber-800 tracking-wider">
            Aptitude & Mental Ability
          </span>
          <div className="text-2xl font-black text-amber-900">
            {breakdown.aptitude_hours} <span className="text-xs font-medium">Hours Daily</span>
          </div>
          <p className="text-[11px] text-slate-600">Simplification, Percentage & Time-Work</p>
        </div>
      </div>

      {/* Milestone Roadmap */}
      {milestones.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Flag className="w-5 h-5 text-secondary" />
              <span>{language === 'ta' ? 'தயாரிப்பு மைல்கற்கள்' : 'Preparation Milestone Roadmap'}</span>
            </h2>
            <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
              Current Phase: {studyPhase.replace('_', ' ')}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {milestones.map((m: any, idx: number) => (
              <div
                key={idx}
                className={`p-5 rounded-2xl border space-y-2 ${
                  m.status === 'in_progress'
                    ? 'bg-teal-50/70 border-teal-300'
                    : m.status === 'completed'
                    ? 'bg-emerald-50/60 border-emerald-200'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase text-slate-500">Target: {m.target_date}</span>
                  <span className="font-bold uppercase px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                    {m.status.replace('_', ' ')}
                  </span>
                </div>
                <h3 className="text-sm font-black text-slate-900">
                  {language === 'ta' ? m.phase_ta : m.phase}
                </h3>
                <p className="text-xs text-slate-600">{m.focus}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Schedule Days */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-slate-900">Weekly Learning Milestones & Interactive Checklist</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plan?.schedule?.weekly_schedule?.map((item: any, dayIdx: number) => (
            <div
              key={dayIdx}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-subtle space-y-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-sm font-black text-slate-900">{item.day}</span>
                <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                  {item.slots.filter((s: any) => s.completed).length}/{item.slots.length} Done
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {item.slots.map((s: any, sIdx: number) => (
                  <button
                    key={sIdx}
                    type="button"
                    onClick={() => handleToggleSlot(dayIdx, sIdx)}
                    className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-2 transition ${
                      s.completed
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-slate-50 border-slate-100 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      {s.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className={`font-bold block ${s.completed ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                          {s.subject}
                        </span>
                        <span className="text-slate-500 font-tamil">{s.topic}</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-secondary bg-white px-2 py-0.5 rounded shadow-2xs shrink-0">
                      {s.duration}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-2 text-[11px] text-amber-800 bg-amber-50/60 p-2.5 rounded-xl border border-amber-100 flex items-center gap-1.5 font-medium">
                <Target className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>Daily Target: {item.goal}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
