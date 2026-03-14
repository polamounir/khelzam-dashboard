import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDevices, fetchDeviceHistory } from '../../store/slices/adminSlice';
import { 
  ShieldAlert, 
  Smartphone, 
  Laptop, 
  Search, 
  History, 
  MoreHorizontal,
  Clock,
  Globe,
  Monitor
} from 'lucide-react';
import { format } from 'date-fns';
import DeviceDetails from './components/DeviceDetails';

const SecurityLogs = () => {
  const dispatch = useDispatch();
  const { devices, deviceHistory, loading } = useSelector((state) => state.admin);
  const [selectedFingerprint, setSelectedFingerprint] = React.useState(null);

  useEffect(() => {
    dispatch(fetchDevices());
  }, [dispatch]);

  const handleDeviceClick = (fingerprint) => {
    setSelectedFingerprint(fingerprint);
    dispatch(fetchDeviceHistory(fingerprint));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
          <ShieldAlert className="w-8 h-8 text-rose-600" />
          Security Logs
        </h1>
        <p className="text-slate-500 mt-1">Monitor unique devices and historical access patterns.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Device List */}
        <div className="lg:col-span-1 border border-slate-100 bg-white rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-50 bg-slate-50/50">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Unique Devices</h3>
          </div>
          <div className="divide-y divide-slate-50 max-h-[600px] overflow-y-auto">
            {(devices || []).map((device) => (
              <button
                key={device.clientFingerprints[0]}
                onClick={() => handleDeviceClick(device.clientFingerprints[0])}
                className={`w-full text-left p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group ${
                  selectedFingerprint === device.clientFingerprints[0] ? 'bg-indigo-50/50' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${selectedFingerprint === device.clientFingerprints[0] ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 truncate w-32">{device.clientFingerprints[0]?.substring(0, 12) || 'Unknown'}</p>
                    <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">
                      Last seen: {device.lastSeen ? format(new Date(device.lastSeen), 'MMM dd, HH:mm') : 'Recently'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-indigo-600">{device.requestCount || 0} requests</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Access History */}
        <div className="lg:col-span-2 space-y-4">
          {!selectedFingerprint ? (
            <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-12 h-full min-h-[400px]">
              <div className="p-4 bg-white rounded-full shadow-sm mb-4">
                <Monitor className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium font-sans">Select a device to view analysis</p>
            </div>
          ) : (
            <DeviceDetails data={deviceHistory} loading={loading} />
          )}
        </div>
      </div>
    </div>
  );
};

export default SecurityLogs;
