import React from 'react';

const ExamGeneralInfo = ({ register, errors }) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
      <h2 className="text-lg font-bold text-slate-800 border-b border-slate-50 pb-4">General Information</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Exam Title</label>
          <input 
            {...register('title')}
            className={`w-full px-4 py-2.5 bg-slate-50 border ${errors.title ? 'border-red-300' : 'border-slate-200'} rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all`}
            placeholder="e.g. Fullstack Developer Assessment"
          />
          {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
          <textarea 
            {...register('description')}
            rows={4}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none"
            placeholder="Provide context for the exam..."
          />
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date & Time</label>
            <input 
              type="datetime-local"
              {...register('startDate')}
              className={`w-full px-4 py-2.5 bg-slate-50 border ${errors.startDate ? 'border-red-300' : 'border-slate-200'} rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all`}
            />
            {errors.startDate && <p className="mt-1 text-xs text-red-500">{errors.startDate.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">End Date & Time</label>
            <input 
              type="datetime-local"
              {...register('endDate')}
              className={`w-full px-4 py-2.5 bg-slate-50 border ${errors.endDate ? 'border-red-300' : 'border-slate-200'} rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all`}
            />
            {errors.endDate && <p className="mt-1 text-xs text-red-500">{errors.endDate.message}</p>}
          </div>
        </div>

        {/* Draft option removed as per requirement */}
      </div>
    </div>
  );
};

export default ExamGeneralInfo;
