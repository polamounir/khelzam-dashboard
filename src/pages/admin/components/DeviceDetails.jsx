import React from 'react';
import { 
  Activity, 
  Clock, 
  Globe, 
  AlertTriangle, 
  CheckCircle2, 
  FileText,
  MousePointer2,
  Calendar
} from 'lucide-react';
import { format } from 'date-fns';

const DeviceDetails = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 h-full min-h-[400px]">
        <Activity className="w-8 h-8 animate-spin text-indigo-600 mb-4" />
        <p className="text-slate-500 font-medium font-sans">Analyzing device history...</p>
      </div>
    );
  }

  if (!data) return null;

  const { summary, submissions, logs } = data;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Overall Activity</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold text-slate-800">{summary?.totalFound || 0}</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase">Requests</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Integrity Status</p>
          <div className="flex items-end justify-between">
            <h3 className={`text-2xl font-bold ${summary?.integritySummary?.isSuspected ? 'text-rose-600' : 'text-emerald-600'}`}>
              {summary?.integritySummary?.isSuspected ? 'Suspected' : 'Verified'}
            </h3>
            {summary?.integritySummary?.isSuspected ? (
              <AlertTriangle className="w-5 h-5 text-rose-500" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            )}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Participation</p>
          <div className="flex items-end justify-between">
            <h3 className="text-2xl font-bold text-slate-800">{summary?.submissionCount || 0}</h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 uppercase">Exams Taken</span>
          </div>
        </div>
      </div>

      {/* Stats Mini Banner */}
      <div className="bg-slate-900 rounded-2xl p-4 flex items-center justify-around gap-4 text-white">
        <div className="text-center">
            <p className="text-[9px] text-slate-400 uppercase font-bold tracking-tighter">Unique IPs</p>
            <p className="text-sm font-bold">{(summary?.uniqueIps || []).length}</p>
        </div>
        <div className="w-px h-8 bg-slate-800" />
        <div className="text-center">
            <p className="text-[9px] text-slate-400 uppercase font-bold tracking-tighter">Methods</p>
            <p className="text-sm font-bold">{(summary?.methods || []).join(', ')}</p>
        </div>
        <div className="w-px h-8 bg-slate-800" />
        <div className="text-center">
            <p className="text-[9px] text-slate-400 uppercase font-bold tracking-tighter">Last Active</p>
            <p className="text-sm font-bold">{summary?.lastSeen ? format(new Date(summary.lastSeen), 'MMM dd, HH:mm') : 'N/A'}</p>
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800">Exam History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white border-b border-slate-50 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3">Exam</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(submissions || []).map((sub) => (
                <tr key={sub._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-3">
                    <p className="text-sm font-semibold text-slate-700">{sub.examId?.title || 'Unknown Exam'}</p>
                  </td>
                  <td className="px-6 py-3 text-xs text-slate-500">
                    {sub.submittedAt ? format(new Date(sub.submittedAt), 'MMM dd, HH:mm') : 'N/A'}
                  </td>
                  <td className="px-6 py-3 text-right">
                    <span className="text-sm font-bold text-indigo-600">{sub.score}%</span>
                  </td>
                </tr>
              ))}
              {(!submissions || submissions.length === 0) && (
                <tr>
                  <td colSpan="3" className="px-6 py-8 text-center text-xs text-slate-400 italic">No submissions found for this device</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Logs Timeline */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
          <Activity className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-bold text-slate-800">Raw Request Logs</h3>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            {(logs || []).map((log, i) => (
              <div key={log._id || i} className="flex gap-4 group">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full border-2 border-white shadow-sm ${
                    log.method === 'POST' ? 'bg-emerald-500' : 'bg-blue-500'
                  }`} />
                  {i !== logs.length - 1 && <div className="w-px flex-1 bg-slate-100 my-1 group-hover:bg-indigo-200 transition-colors" />}
                </div>
                <div className="flex-1 pb-6">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 font-mono">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        log.method === 'GET' ? 'bg-blue-50 text-blue-600' : 
                        log.method === 'POST' ? 'bg-emerald-50 text-emerald-600' : 
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {log.method}
                      </span>
                      <span className="text-[11px] text-slate-700 font-semibold truncate max-w-[200px] sm:max-w-xs md:max-w-md" title={log.url}>
                        {log.url}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-sans shrink-0">
                      <Clock className="w-3 h-3" />
                      {log.timestamp ? format(new Date(log.timestamp), 'HH:mm:ss') : '--:--:--'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Globe className="w-3 h-3" />
                      {log.ip}
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1 italic truncate max-w-sm" title={log.headers?.['user-agent']}>
                      <Activity className="w-3 h-3" />
                      {log.headers?.['user-agent']?.substring(0, 80) || 'Unknown User Agent'}...
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeviceDetails;
