import React from 'react';
import { 
  AlertCircle, 
  ExternalLink, 
  Eye, 
  Clock, 
  Shield, 
  ShieldAlert,
  ChevronDown
} from 'lucide-react';
import { format } from 'date-fns';

const IntegrityTimeline = ({ student, events }) => {
  // Mock events if not provided
  const mockEvents = events || [
    { type: 'TAB_BLUR', timestamp: new Date(Date.now() - 1000 * 60 * 15), duration: '2s' },
    { type: 'TAB_FOCUS', timestamp: new Date(Date.now() - 1000 * 60 * 14.8), details: 'Returned to tab' },
    { type: 'TAB_BLUR', timestamp: new Date(Date.now() - 1000 * 60 * 10), duration: '45s' },
    { type: 'TAB_FOCUS', timestamp: new Date(Date.now() - 1000 * 60 * 9.25), details: 'Returned after long delay' },
    { type: 'SCREENSHOT_CAPTURED', timestamp: new Date(Date.now() - 1000 * 60 * 5), details: 'Suspicious activity detected' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-600" />
            Integrity Timeline
          </h2>
          <p className="text-xs text-slate-500 mt-1">Detailed event log for {student?.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-rose-50 text-rose-600 text-[10px] font-bold uppercase rounded-full border border-rose-100">
            5 Abnormal Events
          </span>
        </div>
      </div>

      <div className="p-8">
        <div className="relative border-l-2 border-slate-100 ml-4 pl-8 space-y-8">
          {mockEvents.map((event, index) => (
            <div key={index} className="relative">
              {/* Event Dot */}
              <div className={`absolute -left-[41px] top-0 w-5 h-5 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${
                event.type.includes('BLUR') || event.type.includes('ALERT') 
                  ? 'bg-rose-500' 
                  : event.type.includes('FOCUS') 
                    ? 'bg-emerald-500' 
                    : 'bg-indigo-500'
              }`}>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-800">
                    {event.type.replace(/_/g, ' ')}
                  </p>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {format(event.timestamp, 'HH:mm:ss')}
                  </span>
                </div>
                
                <p className="text-xs text-slate-600">
                  {event.details || `Student ${event.type === 'TAB_BLUR' ? 'exited' : 'returned to'} the exam window.`}
                </p>

                {event.duration && (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded-lg text-[10px] font-semibold text-slate-600">
                    <Clock className="w-3 h-3" />
                    Away for {event.duration}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-center">
        <button className="text-xs font-bold text-slate-500 hover:text-indigo-600 flex items-center gap-1">
          <ChevronDown className="w-4 h-4" />
          View Complete System Log
        </button>
      </div>
    </div>
  );
};

export default IntegrityTimeline;
