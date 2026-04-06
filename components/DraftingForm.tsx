
import React, { useState } from 'react';
import { RTIDraftDetails } from '../types';

interface DraftingFormProps {
  onCancel: () => void;
  onSubmit: (details: RTIDraftDetails) => void;
}

const DraftingForm: React.FC<DraftingFormProps> = ({ onCancel, onSubmit }) => {
  const [details, setDetails] = useState<RTIDraftDetails>({
    authority: '',
    subject: '',
    specificDetails: '',
    period: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(details);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-300">
        <div className="bg-indigo-900 px-8 py-6 text-white relative">
          <button 
            onClick={onCancel}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <i className="fas fa-times"></i>
          </button>
          <div className="flex items-center space-x-3 mb-1">
            <i className="fas fa-file-signature text-amber-400 text-2xl"></i>
            <h3 className="text-xl font-bold">Draft RTI Application</h3>
          </div>
          <p className="text-indigo-200 text-xs">Prepare a formal inquiry based on available information.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Target Public Authority</label>
            <input
              required
              placeholder="e.g. Ministry of Road Transport and Highways"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              value={details.authority}
              onChange={e => setDetails({ ...details, authority: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Subject of Inquiry</label>
            <input
              required
              placeholder="e.g. Information regarding NH-44 budget allocation"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
              value={details.subject}
              onChange={e => setDetails({ ...details, subject: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 md:col-span-1">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Specific Period</label>
              <input
                placeholder="e.g. 2021 to 2024"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm"
                value={details.period}
                onChange={e => setDetails({ ...details, period: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Specific Details Needed</label>
            <textarea
              required
              rows={3}
              placeholder="Describe the exact documents or data points you need..."
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-sm resize-none"
              value={details.specificDetails}
              onChange={e => setDetails({ ...details, specificDetails: e.target.value })}
            ></textarea>
          </div>

          <div className="pt-4 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center"
            >
              <i className="fas fa-magic mr-2"></i>
              Generate Draft
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DraftingForm;
