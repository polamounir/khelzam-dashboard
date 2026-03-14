import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchExams } from '../store/slices/examSlice';
import { fetchAdmins, fetchStats } from '../store/slices/adminSlice';
import { format } from 'date-fns';
import { 
  FileText, 
  Users, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle,
  BarChart3,
  Loader2
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        {trend !== undefined && (
          <p className={`text-xs mt-2 flex items-center gap-1 ${trend > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            <TrendingUp className={`w-3 h-3 ${trend < 0 ? 'rotate-180' : ''}`} />
            {Math.abs(trend)}% from last month
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const dispatch = useDispatch();
  const { exams, loading: examsLoading } = useSelector((state) => state.exams);
  const { stats, loading: adminLoading } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchExams());
    dispatch(fetchStats());
  }, [dispatch]);

  const summaryStats = [
    { title: 'Total Users', value: adminLoading ? '...' : ((stats?.users?.totalAdmins || 0) + (stats?.users?.studentCount || 0)), icon: Users, color: 'bg-indigo-50 text-indigo-600' },
    { title: 'Total Exams', value: adminLoading ? '...' : (stats?.exams?.totalExams || 0), icon: FileText, color: 'bg-blue-50 text-blue-600' },
    { title: 'Submissions', value: adminLoading ? '...' : (stats?.submissions?.totalSubmissions || 0), icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
    { title: 'Avg Score', value: adminLoading ? '...' : (stats?.submissions?.avgScore || 0), icon: BarChart3, color: 'bg-amber-50 text-amber-600' },
  ];

  const userStats = [
    { title: 'Total Students', value: adminLoading ? '...' : (stats?.users?.studentCount || 0), icon: Users, color: 'bg-sky-50 text-sky-600' },
    { title: 'Normal Admins', value: adminLoading ? '...' : (stats?.users?.normalAdmins || 0), icon: Users, color: 'bg-violet-50 text-violet-600' },
    { title: 'Super Admins', value: adminLoading ? '...' : (stats?.users?.superAdmins || 0), icon: Users, color: 'bg-fuchsia-50 text-fuchsia-600' },
    { title: 'Active Admins', value: adminLoading ? '...' : (stats?.users?.totalAdmins || 0), icon: Users, color: 'bg-indigo-50/50 text-indigo-400' },
  ];

  const securityStats = [
    { title: 'Unique Devices', value: adminLoading ? '...' : (stats?.activity?.uniqueDeviceCount || 0), icon: BarChart3, color: 'bg-slate-50 text-slate-500' },
    { title: 'Total Requests', value: adminLoading ? '...' : (stats?.activity?.totalRequests || 0), icon: TrendingUp, color: 'bg-cyan-50 text-cyan-600' },
    { title: 'Tab Exits', value: adminLoading ? '...' : (stats?.submissions?.totalTabExits || 0), icon: AlertCircle, color: 'bg-rose-50 text-rose-600' },
    { title: 'Integrity Events', value: adminLoading ? '...' : (stats?.submissions?.totalIntegrityEvents || 0), icon: AlertCircle, color: 'bg-orange-50 text-orange-600' },
  ];

  if (adminLoading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Dashboard</h1>
          <p className="text-slate-500 mt-1">Real-time overview of your exam infrastructure.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-xl text-indigo-700 text-sm font-bold border border-indigo-100 animate-pulse">
          <TrendingUp className="w-4 h-4" />
          Live System Monitoring
        </div>
      </div>

      {/* SECTION 1: SYSTEM SNAPSHOT */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">System Snapshot</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {summaryStats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>
      </section>

      {/* SECTION 2: USER MANAGEMENT */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">User Distribution</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {userStats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>
      </section>

      {/* SECTION 3: SECURITY & ACTIVITY */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">Security & Activity</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {securityStats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800">Recent Exam Activity</h2>
            <button className="text-indigo-600 text-sm font-medium hover:underline">View All</button>
          </div>
          <div className="space-y-6">
            {exams.length > 0 ? (
              exams.slice(0, 3).map((exam, i) => (
                <div key={exam._id || i} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">New Exam: "{exam.title}"</p>
                    <p className="text-xs text-slate-500">
                      by {exam.creator?.name || 'Admin'} • {exam.createdAt ? format(new Date(exam.createdAt), 'MMM dd') : 'Recently'}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase rounded">Exam</span>
                </div>
              ))
            ) : (
              <p className="text-center text-slate-400 py-8 text-sm italic">No recent activity found.</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6 font-display">System Health</h2>
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-emerald-800">Status: Operational</p>
                <p className="text-xs text-emerald-600 mt-1">AI Monitoring is active across all ongoing exams.</p>
              </div>
            </div>
            <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl flex gap-3">
               <BarChart3 className="w-5 h-5 text-orange-500 shrink-0" />
               <div>
                  <p className="text-sm font-semibold text-orange-800">Avg. Question Load</p>
                  <p className="text-xs text-orange-600 mt-1">{stats?.exams?.totalQuestions || 0} questions served.</p>
               </div>
            </div>
            <p className="text-center text-[10px] text-slate-400 mt-4 italic">Infrastructure metrics are updated in real-time.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
