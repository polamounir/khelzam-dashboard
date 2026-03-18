import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSubmissions, fetchAllSubmissions, deleteSubmission } from '../../store/slices/submissionSlice';
import { fetchExams } from '../../store/slices/examSlice';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Users, 
  Search, 
  Filter, 
  Download,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { Loader2 } from 'lucide-react';

const SubmissionList = ({ examId: propExamId, isModal = false }) => {
  const { examId: routeExamId } = useParams();
  const examId = propExamId || routeExamId;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { submissions, loading } = useSelector((state) => state.submissions);
  const { exams } = useSelector((state) => state.exams);

  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('All status');

  useEffect(() => {
    dispatch(fetchExams());
    if (examId) {
      dispatch(fetchSubmissions(examId));
    } else {
      dispatch(fetchAllSubmissions());
    }
  }, [dispatch, examId]);

  const currentExamName = exams.find(e => e._id === examId)?.title || 'Exam';

  const filteredSubmissions = submissions
    .filter(sub => {
      const matchesSearch = sub.userName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           sub.deviceFingerprint?.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (statusFilter === 'All status') return matchesSearch;
      
      const isFlagged = (sub.integrityEvents?.length || 0) > 3;
      const status = isFlagged ? 'flagged' : 'verified';
      return matchesSearch && status === statusFilter.toLowerCase();
    })
    .sort((a, b) => (b.score || 0) - (a.score || 0));

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this submission?')) {
      const result = await dispatch(deleteSubmission(id));
      if (deleteSubmission.fulfilled.match(result)) {
        toast.success('Submission deleted successfully');
      } else {
        toast.error(result.payload || 'Failed to delete submission');
      }
    }
  };

  return (
    <div className="space-y-6">
      {!isModal && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
              <span 
                onClick={() => navigate('/exams')}
                className="hover:text-indigo-600 cursor-pointer"
              >
                Exams
              </span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-slate-900 font-medium">Submissions ({currentExamName})</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-800">
              {examId ? `Results: ${currentExamName}` : 'All Results'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm">
              <Download className="w-4 h-4" />
              Export Results
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase mb-2">Completion Rate</p>
          <div className="flex items-end gap-3">
            <h3 className="text-2xl font-bold text-slate-800">94.2%</h3>
            <span className="text-xs text-emerald-600 flex items-center gap-1 mb-1">
              <TrendingUp className="w-3 h-3" /> +2.4%
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase mb-2">Average Score</p>
          <div className="flex items-end gap-3">
            <h3 className="text-2xl font-bold text-slate-800">68/100</h3>
            <span className="text-xs text-rose-600 flex items-center gap-1 mb-1">
              <TrendingDown className="w-3 h-3" /> -5.1%
            </span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase mb-2">Integrity Score</p>
          <div className="flex items-end gap-3">
            <h3 className="text-2xl font-bold text-slate-800">Good</h3>
            <span className="text-xs text-slate-500 mb-1">Based on alerts</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-500">Integrity:</label>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option>All status</option>
              <option>Verified</option>
              <option>Flagged</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Submission Date</th>
                <th className="px-6 py-4">Exits</th>
                <th className="px-6 py-4">Score</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
                    <p className="text-sm text-slate-500 mt-2">Fetching submissions...</p>
                  </td>
                </tr>
              ) : filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                    No submissions found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub, i) => (
                  <tr key={sub._id || i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-400">
                          {sub.userName?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{sub.userName}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{sub.deviceFingerprint?.substring(0, 12)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {sub.createdAt ? format(new Date(sub.createdAt), 'MMM dd, HH:mm') : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 text-sm font-bold ${(sub.integrityEvents?.length || 0) > 3 ? 'text-rose-600' : 'text-slate-700'}`}>
                        {sub.integrityEvents?.length || 0}
                        {(sub.integrityEvents?.length || 0) > 3 && <AlertTriangle className="w-3.5 h-3.5" />}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-800">
                      {sub.score !== undefined ? `${sub.score}%` : 'Pending'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        (sub.integrityEvents?.length || 0) > 3 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                      }`}>
                        {(sub.integrityEvents?.length || 0) > 3 ? 'Flagged' : 'Verified'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(sub._id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Submission"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SubmissionList;
