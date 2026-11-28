import React, { useState, useEffect } from 'react';
import { Users, HelpCircle, FileCheck2, FileText, Newspaper, TrendingUp, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';

export const AdminOverviewPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.getAdminOverview();
        setStats(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Admin Overview & Platform Health</h1>
        <p className="text-xs text-slate-500">Live operational database metrics and student attempt records.</p>
      </div>

      {/* 6 Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Students', count: stats?.total_students, icon: Users, color: 'text-blue-600 bg-blue-50' },
          { label: 'Questions', count: stats?.total_questions, icon: HelpCircle, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Mock Tests', count: stats?.total_mock_tests, icon: FileCheck2, color: 'text-purple-600 bg-purple-50' },
          { label: 'Materials', count: stats?.total_materials, icon: FileText, color: 'text-amber-600 bg-amber-50' },
          { label: 'Attempts', count: stats?.total_attempts, icon: TrendingUp, color: 'text-rose-600 bg-rose-50' },
          { label: 'Current Affairs', count: stats?.total_current_affairs, icon: Newspaper, color: 'text-indigo-600 bg-indigo-50' },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900">{item.count ?? 0}</div>
                <span className="text-[11px] font-bold text-slate-500 uppercase">{item.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Student Attempts Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-subtle p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Recent Test Invocations</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b border-slate-200">
              <tr>
                <th className="p-3">Student Name</th>
                <th className="p-3">Test Title</th>
                <th className="p-3 text-center">Score</th>
                <th className="p-3 text-center">Accuracy</th>
                <th className="p-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats?.recent_attempts?.map((a: any) => (
                <tr key={a.id} className="hover:bg-slate-50/50">
                  <td className="p-3 font-semibold text-slate-900">{a.student_name}</td>
                  <td className="p-3 text-slate-600 font-medium">{a.test_title}</td>
                  <td className="p-3 text-center font-bold text-primary">{a.score}</td>
                  <td className="p-3 text-center font-bold text-emerald-600">{a.accuracy}%</td>
                  <td className="p-3 text-right text-slate-500 font-mono">{a.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
