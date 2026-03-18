import React from 'react';
import { RotateCcw, Play, X } from 'lucide-react';

const DraftResumeModal = ({ isOpen, onResume, onStartFresh }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="relative p-8 text-center">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <RotateCcw className="w-10 h-10 text-indigo-600 animate-spin-slow" />
          </div>
          
          <h2 className="text-2xl font-bold text-slate-800 mb-3">Unsaved Draft Found</h2>
          <p className="text-slate-600 mb-8">
            We found an unsaved draft from your last session. Would you like to continue where you left off?
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={onResume}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-200"
            >
              <Play className="w-5 h-5 fill-current" />
              Resume My Progress
            </button>
            
            <button
              onClick={onStartFresh}
              className="w-full flex items-center justify-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold transition-all border border-slate-100"
            >
              <X className="w-5 h-5" />
              Start Fresh (Clear Draft)
            </button>
          </div>
        </div>
        
        <div className="bg-slate-50 px-8 py-4 text-center border-t border-slate-100">
          <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">
            Your draft is saved locally on this device
          </p>
        </div>
      </div>
    </div>
  );
};

export default DraftResumeModal;
