
import React, { useState } from 'react';
import { Alert } from '../types';

interface AlertsManagerProps {
  alerts: Alert[];
  onAddAlert: (keyword: string, agency: string) => void;
  onRemoveAlert: (id: string) => void;
  onClose: () => void;
}

const AlertsManager: React.FC<AlertsManagerProps> = ({ alerts, onAddAlert, onRemoveAlert, onClose }) => {
  const [keyword, setKeyword] = useState('');
  const [agency, setAgency] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    onAddAlert(keyword.trim(), agency.trim());
    setKeyword('');
    setAgency('');
  };

  return (
    <div className="fixed inset-0 bg-stone-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-stone-200 animate-in zoom-in-95 duration-300">
        <div className="bg-stone-900 px-8 py-6 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <i className="fas fa-times"></i>
          </button>
          <div className="flex items-center space-x-3 mb-1">
            <i className="fas fa-bell text-amber-500 text-2xl"></i>
            <h3 className="text-xl font-bold font-mono tracking-tight">Archive Watchlist</h3>
          </div>
          <p className="text-stone-400 text-[10px] uppercase font-bold tracking-widest">Setup in-app notifications for new declassifications</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="mb-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-widest mb-2">Search Term</label>
                <input
                  type="text"
                  placeholder="e.g. MKUltra"
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all text-sm font-mono"
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-widest mb-2">Agency (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. CIA"
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-stone-900 outline-none transition-all text-sm font-mono"
                  value={agency}
                  onChange={e => setAgency(e.target.value)}
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center justify-center uppercase tracking-widest"
            >
              <i className="fas fa-plus mr-2"></i> Add to Watchlist
            </button>
          </form>

          <div className="border-t border-stone-100 pt-6">
            <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest mb-4">Active Alerts ({alerts.length})</h4>
            {alerts.length === 0 ? (
              <div className="text-center py-8 text-stone-400 italic text-sm">
                No active monitors found. Add keywords to watch for declassified files.
              </div>
            ) : (
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {alerts.map(alert => (
                  <div key={alert.id} className="flex items-center justify-between p-4 bg-stone-50 border border-stone-200 rounded-xl">
                    <div>
                      <div className="text-sm font-bold font-mono text-stone-800 tracking-tight">{alert.keyword}</div>
                      {alert.agency && (
                        <div className="text-[10px] font-bold text-amber-700 uppercase">{alert.agency} Archive</div>
                      )}
                    </div>
                    <button 
                      onClick={() => onRemoveAlert(alert.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-all"
                    >
                      <i className="fas fa-trash-alt text-xs"></i>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsManager;
