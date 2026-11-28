import React, { useState, useEffect } from 'react';
import { Users, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';

export const AdminStudentsPage: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminStudents();
      setStudents(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleToggle = async (id: string) => {
    try {
      await api.toggleStudentStatus(id);
      fetchStudents();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Student Accounts Roster</h1>
        <p className="text-xs text-slate-500">Monitor active student enrollments, exam attempts, and moderation status.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b border-slate-200">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Mobile</th>
                  <th className="p-3 text-center">Language</th>
                  <th className="p-3 text-center">Level</th>
                  <th className="p-3 text-center">Attempts</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold text-slate-900">{s.full_name}</td>
                    <td className="p-3 text-slate-600">{s.email}</td>
                    <td className="p-3 text-slate-500">{s.mobile || '-'}</td>
                    <td className="p-3 text-center font-bold uppercase">{s.preferred_language}</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                        {s.preparation_level}
                      </span>
                    </td>
                    <td className="p-3 text-center font-bold text-primary">{s.attempts_count}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${s.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {s.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleToggle(s.id)}
                        className="text-xs text-blue-600 hover:underline font-bold"
                      >
                        {s.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
