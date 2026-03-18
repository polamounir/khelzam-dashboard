import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchExams, deleteExam } from '../../store/slices/examSlice';
import { 
  FileText, 
  Plus, 
  MoreVertical, 
  Trash2, 
  Edit, 
  Eye, 
  Calendar,
  User as UserIcon,
  Search,
  Loader2,
  Copy,
  Check,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import SubmissionList from '../results/SubmissionList';

const SubmissionModal = ({ isOpen, onClose, examId, examTitle }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Exam Results</h2>
            <p className="text-sm text-slate-500 mt-0.5">{examTitle}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200/50 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <SubmissionList examId={examId} isModal={true} />
        </div>
      </div>
    </div>
  );
};

const ExamList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { exams, loading, error } = useSelector((state) => state.exams);
  const { user } = useSelector((state) => state.auth);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('All status');
  const [copiedId, setCopiedId] = React.useState(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [selectedExam, setSelectedExam] = React.useState(null);

  useEffect(() => {
    dispatch(fetchExams());
  }, [dispatch]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this exam?')) {
      const result = await dispatch(deleteExam(id));
      if (deleteExam.fulfilled.match(result)) {
        toast.success('Exam deleted successfully');
      } else {
        toast.error(result.payload || 'Failed to delete exam');
      }
    }
  };
  const handleCopyId = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success('ID copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatus = (start, end) => {
    const now = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (now < startDate) return 'upcoming';
    if (now > endDate) return 'expired';
    return 'active';
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         exam.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'All status') return matchesSearch;
    
    const status = getStatus(exam.startDate, exam.endDate);
    return matchesSearch && status === statusFilter.toLowerCase();
  });

  if (loading && exams.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Exam Management</h1>
          <p className="text-slate-500 mt-1">Create and manage your competitive exams here.</p>
        </div>
        <button 
          onClick={() => navigate('/exams/new')}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Create New Exam
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search exams..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-500">Filter by Status:</label>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg text-sm px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option>All status</option>
              <option>Active</option>
              <option>Upcoming</option>
              <option>Expired</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Title & Description</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Created By</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExams.length > 0 ? (
                filteredExams.map((exam) => (
                  <tr key={exam._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                            {exam.title}
                            {exam.isDraft && (
                              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase bg-amber-100 text-amber-700 border border-amber-200">
                                Draft
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 truncate max-w-[200px]">{exam.description || 'No description'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{exam.startDate ? format(new Date(exam.startDate), 'MMM dd, HH:mm') : 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <span className="w-3.5 h-px bg-slate-300"></span>
                          <span>{exam.endDate ? format(new Date(exam.endDate), 'MMM dd, HH:mm') : 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                          <UserIcon className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-medium text-slate-700">{exam.createdBy?.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleCopyId(exam._id)}
                          className={`p-2 rounded-lg transition-colors ${copiedId === exam._id ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'}`}
                          title="Copy Exam ID"
                        >
                          {copiedId === exam._id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={() => {
                            setSelectedExam(exam);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="View Submissions"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => navigate(`/exams/edit/${exam._id}`)}
                          className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Edit Exam"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {user?.role === 'super' && (
                          <button 
                            onClick={() => handleDelete(exam._id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-200">
                        <FileText className="w-8 h-8" />
                      </div>
                      <p className="text-slate-500 font-medium">No exams found.</p>
                      <button className="text-indigo-600 text-sm font-semibold hover:underline">Create your first exam</button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <SubmissionModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        examId={selectedExam?._id}
        examTitle={selectedExam?.title}
      />
    </div>
  );
};

export default ExamList;
