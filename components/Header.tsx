
import React from 'react';
import { APP_NAME } from '../constants';
import { AppMode } from '../types';

interface HeaderProps {
  onClear?: () => void;
  onDownload?: () => void;
  onOpenAlerts?: () => void;
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const Header: React.FC<HeaderProps> = ({ onClear, onDownload, onOpenAlerts, activeMode, onModeChange }) => {
  const getThemeColor = () => {
    if (activeMode === 'rti') return 'bg-indigo-600';
    if (activeMode === 'global') return 'bg-teal-600';
    return 'bg-stone-900';
  };

  const getExportColor = () => {
    if (activeMode === 'rti') return 'border-indigo-100 text-indigo-600 hover:bg-indigo-50';
    if (activeMode === 'global') return 'border-teal-100 text-teal-600 hover:bg-teal-50';
    return 'border-stone-200 text-stone-700 hover:bg-stone-100';
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className={`p-2 rounded-xl ${getThemeColor()} text-white shadow-sm transition-colors`}>
              <i className={`fas ${
                activeMode === 'rti' ? 'fa-landmark' : 
                activeMode === 'global' ? 'fa-globe-americas' : 
                'fa-shield-halved'
              }`}></i>
            </div>
            <div>
              <h1 className={`text-lg font-bold text-gray-900 tracking-tight leading-none ${activeMode === 'declassified' ? 'font-mono' : ''}`}>{APP_NAME}</h1>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Advanced Research Node</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {activeMode === 'declassified' && onOpenAlerts && (
              <button 
                onClick={onOpenAlerts}
                className="flex items-center space-x-2 px-3 py-1.5 border border-amber-200 bg-amber-50 text-amber-700 rounded-lg text-xs font-bold transition-all shadow-sm hover:bg-amber-100"
                title="Archive Watchlist"
              >
                <i className="fas fa-bell"></i>
                <span className="hidden sm:inline">Watchlist</span>
              </button>
            )}
            {onDownload && (
              <button 
                onClick={onDownload}
                className={`flex items-center space-x-2 px-3 py-1.5 border rounded-lg text-xs font-bold transition-all shadow-sm ${getExportColor()}`}
                title="Download Full Session PDF"
              >
                <i className="fas fa-file-pdf"></i>
                <span className="hidden sm:inline">Export PDF</span>
              </button>
            )}
            {onClear && (
              <button 
                onClick={onClear}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                title="Reset Session"
              >
                <i className="fas fa-trash-alt text-sm"></i>
              </button>
            )}
          </div>
        </div>

        <nav className="flex space-x-1 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => onModeChange('rti')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-lg transition-all ${
              activeMode === 'rti' 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <i className="fas fa-balance-scale-left"></i>
            <span>RTI Officer</span>
          </button>
          <button
            onClick={() => onModeChange('global')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-lg transition-all ${
              activeMode === 'global' 
                ? 'bg-white text-teal-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <i className="fas fa-atlas"></i>
            <span>Global</span>
          </button>
          <button
            onClick={() => onModeChange('declassified')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-lg transition-all ${
              activeMode === 'declassified' 
                ? 'bg-stone-900 text-white shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <i className="fas fa-eye-slash"></i>
            <span>Declassified</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
