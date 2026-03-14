import React from 'react';
import { 
  Users, 
  UserPlus, 
  Mail, 
  Shield, 
  ShieldCheck, 
  Trash2, 
  Search,
  Download,
  FileSpreadsheet,
  FileJson,
  Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

import { useDispatch, useSelector } from 'react-redux';
import { fetchAdmins, createAdmin } from '../../store/slices/adminSlice';
import { useForm } from 'react-hook-form';

const AdminManagement = () => {
  const dispatch = useDispatch();
  const { admins, loading } = useSelector((state) => state.admin);
  const [showForm, setShowForm] = React.useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { role: 'normal' }
  });

  React.useEffect(() => {
    dispatch(fetchAdmins());
  }, [dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(createAdmin(data));
    if (createAdmin.fulfilled.match(result)) {
      toast.success('Admin created successfully!');
      setShowForm(false);
      reset();
    } else {
      toast.error(result.payload || 'Failed to create admin');
    }
  };

  const exportData = (format) => {
    if (admins.length === 0) {
      toast.error('No data to export');
      return;
    }
    
    const dataStr = format === 'json' 
      ? JSON.stringify(admins, null, 2)
      : 'Name,Email,Role\n' + admins.map(a => `${a.name},${a.email},${a.role}`).join('\n');
    
    const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `admins_export_${new Date().toISOString().split('T')[0]}.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success(`Exported as ${format.toUpperCase()} successfully!`);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-indigo-600" />
            Admin Management
          </h1>
          <p className="text-slate-500 mt-1">Manage staff accounts and export system data.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <button className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm">
              <Download className="w-4 h-4" />
              Export Data
            </button>
            <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl py-2 hidden group-hover:block z-50">
              <button 
                onClick={() => exportData('csv')}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" /> Export as CSV
              </button>
              <button 
                onClick={() => exportData('json')}
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
              >
                <FileJson className="w-4 h-4" /> Export as JSON
              </button>
            </div>
          </div>
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-200"
          >
            <UserPlus className="w-5 h-5" />
            Add Admin
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Admin List Table */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search administrators..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Administrator</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto" />
                        <p className="text-sm text-slate-500 mt-2">Loading administrators...</p>
                      </td>
                    </tr>
                  ) : admins.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                        No administrators found.
                      </td>
                    </tr>
                  ) : (
                    (admins || []).map((admin, i) => (
                      <tr key={admin._id || i} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center font-bold text-indigo-400">
                              {admin.name?.charAt(0) || 'A'}
                            </div>
                            <span className="text-sm font-semibold text-slate-800">{admin.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                            admin.role === 'super' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {admin.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {admin.email}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Stats & Quick Actions Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">System Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Total Admins</span>
                <span className="font-bold text-slate-800">{(admins || []).length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Super Admins</span>
                <span className="font-bold text-slate-800">{(admins || []).filter(a => a.role === 'super').length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">Active Exams</span>
                <span className="font-bold text-slate-800">8</span>
              </div>
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg shadow-indigo-100 text-white relative overflow-hidden">
            <Shield className="absolute -right-4 -bottom-4 w-24 h-24 text-white/10" />
            <h3 className="text-lg font-bold mb-2">Security Note</h3>
            <p className="text-indigo-100 text-xs leading-relaxed">
              Super admins have full control over the system. Be careful when granting super privileges to new staff.
            </p>
          </div>
        </div>
      </div>

      {/* Add Admin Modal (Simplified for demo) */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-800">Register New Admin</h2>
                <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                  <input 
                    {...register('name', { required: 'Name is required' })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="John Smith" 
                  />
                  {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                  <input 
                    {...register('email', { required: 'Email is required' })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="john@khelzam.com" 
                  />
                  {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                  <input 
                    type="password"
                    {...register('password', { required: 'Password is required' })}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="••••••••" 
                  />
                  {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
                  <select 
                    {...register('role')}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="normal">Normal Admin</option>
                    <option value="super">Super Admin</option>
                  </select>
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-colors mt-4 disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Administrator'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const X = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

export default AdminManagement;
