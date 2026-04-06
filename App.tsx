
import React, { useState, useRef, useEffect } from 'react';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import DraftingForm from './components/DraftingForm';
import AlertsManager from './components/AlertsManager';
import { Message, RTIDraftDetails, AppMode, Alert } from './types';
import { rtiService } from './geminiService';
import { jsPDF } from 'jspdf';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

const RTI_WELCOME: Message = {
  id: 'welcome-rti',
  role: 'assistant',
  mode: 'rti',
  content: "Namaste. I am your Right to Information Officer. I specialize in Indian government records and transparency. How can I assist with your inquiry today?",
  timestamp: new Date()
};

const GLOBAL_WELCOME: Message = {
  id: 'welcome-global',
  role: 'assistant',
  mode: 'global',
  content: "Welcome to Global Intelligence. I have unrestricted access to international data, geopolitical facts, and historical records. What world information are you researching?",
  timestamp: new Date()
};

const DECLASSIFIED_WELCOME: Message = {
  id: 'welcome-declassified',
  role: 'assistant',
  mode: 'declassified',
  content: "ACCESS GRANTED. I am the Chief Archivist. I search through FOIA releases, declassified intelligence files, and historical leaks. Provide a target or prompt for archival retrieval.",
  timestamp: new Date()
};

const App: React.FC = () => {
  const [activeMode, setActiveMode] = useState<AppMode>('rti');
  const [messages, setMessages] = useState<Message[]>([RTI_WELCOME, GLOBAL_WELCOME, DECLASSIFIED_WELCOME]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [draftingContext, setDraftingContext] = useState<string | null>(null);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'alert' } | null>(null);
  const [hasKey, setHasKey] = useState<boolean | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentMessages = messages.filter(m => m.mode === activeMode);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        setHasKey(true);
      }
    };
    checkKey();
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeMode]);

  const handleClearChat = () => {
    if (window.confirm("Delete this research history? This action is permanent.")) {
      let baseWelcome = RTI_WELCOME;
      if (activeMode === 'global') baseWelcome = GLOBAL_WELCOME;
      if (activeMode === 'declassified') baseWelcome = DECLASSIFIED_WELCOME;
      setMessages(prev => prev.filter(m => m.mode !== activeMode).concat({ ...baseWelcome, timestamp: new Date() }));
    }
  };

  const handleAddAlert = (keyword: string, agency: string) => {
    const newAlert: Alert = {
      id: Date.now().toString(),
      keyword,
      agency,
      timestamp: new Date(),
      active: true
    };
    setAlerts(prev => [...prev, newAlert]);
    setNotification({ message: `Watchlist updated: Monitoring for "${keyword}"`, type: 'success' });
  };

  const handleRemoveAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const checkAlerts = (content: string) => {
    if (activeMode !== 'declassified') return;
    const matches = alerts.filter(alert => 
      content.toLowerCase().includes(alert.keyword.toLowerCase())
    );
    if (matches.length > 0) {
      setNotification({ 
        message: `Watchlist Match! Found reference to: ${matches[0].keyword}`, 
        type: 'alert' 
      });
    }
  };

  const handleDownloadSession = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - (margin * 2);
    let cursorY = 20;
    const lineHeight = 6.5;

    const checkPageBreak = (neededSpace: number) => {
      if (cursorY + neededSpace > pageHeight - margin - 15) {
        doc.addPage();
        cursorY = margin + 10;
        return true;
      }
      return false;
    };

    let primaryColor = [49, 46, 129];
    let titleStr = 'RTI DISCLOSURE SESSION';
    if (activeMode === 'global') {
      primaryColor = [13, 148, 136];
      titleStr = 'GLOBAL INTELLIGENCE BRIEFING';
    } else if (activeMode === 'declassified') {
      primaryColor = [28, 25, 23];
      titleStr = 'DECLASSIFIED ARCHIVE SUMMARY';
    }
    
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, pageWidth, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text(titleStr, margin, 25);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`CONSOLIDATED RESEARCH RECORD | MODE: ${activeMode.toUpperCase()}`, margin, 32);
    
    cursorY = 55;
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(9);
    doc.text(`System Generation: ${new Date().toLocaleString()}`, margin, cursorY);
    cursorY += 15;

    currentMessages.forEach((msg) => {
      if (msg.isSearching) return;
      checkPageBreak(25);
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      const isUser = msg.role === 'user';
      doc.setTextColor(isUser ? 80 : primaryColor[0], isUser ? 80 : primaryColor[1], isUser ? 80 : primaryColor[2]);
      
      let roleText = 'QUERY:';
      if (!isUser) {
        if (activeMode === 'rti') roleText = 'OFFICIAL DISCLOSURE (RTI OFFICER):';
        if (activeMode === 'global') roleText = 'SYSTEM ANALYTICS (GLOBAL ANALYST):';
        if (activeMode === 'declassified') roleText = 'ARCHIVAL EXTRACT (CHIEF ARCHIVIST):';
      }
      
      doc.text(roleText, margin, cursorY);
      cursorY += 7;

      doc.setFont(activeMode === 'declassified' && !isUser ? 'courier' : 'helvetica', 'normal');
      doc.setTextColor(40, 40, 40);
      doc.setFontSize(9.5);
      
      const cleanContent = msg.content.replace(/₹/g, 'Rs. ').replace(/\*\*/g, '').replace(/\*/g, '').replace(/#/g, '').trim();
      const textLines = doc.splitTextToSize(cleanContent, maxWidth);
      textLines.forEach((line) => {
        checkPageBreak(lineHeight);
        doc.text(line.trim(), margin, cursorY);
        cursorY += lineHeight;
      });

      if (msg.timeline && msg.timeline.length > 0) {
        cursorY += 4;
        checkPageBreak(15);
        doc.setFont('helvetica', 'bold');
        doc.text("TIMELINE / RECORD HISTORY:", margin, cursorY);
        cursorY += 6;
        msg.timeline.forEach(event => {
          checkPageBreak(12);
          doc.setFont('helvetica', 'bold');
          doc.text(`• ${event.date}:`, margin + 5, cursorY);
          cursorY += 5;
          doc.setFont('helvetica', 'normal');
          const evLines = doc.splitTextToSize(event.description, maxWidth - 15);
          evLines.forEach(l => {
            checkPageBreak(5);
            doc.text(l, margin + 10, cursorY);
            cursorY += 5;
          });
        });
      }

      cursorY += 12;
      doc.setDrawColor(230, 230, 230);
      doc.line(margin, cursorY - 6, pageWidth - margin, cursorY - 6);
    });

    doc.save(`Archive_Summary_${activeMode}_${Date.now()}.pdf`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userQuery = input.trim();
    const userMessage: Message = { id: Date.now().toString(), role: 'user', mode: activeMode, content: userQuery, timestamp: new Date() };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const loadingMessage: Message = { id: 'loading-' + Date.now(), role: 'assistant', mode: activeMode, content: '', timestamp: new Date(), isSearching: true };
    setMessages(prev => [...prev, loadingMessage]);

    try {
      const result = await rtiService.askOfficer(userQuery, messages, activeMode);
      const assistantMessage: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        mode: activeMode, 
        content: result.text, 
        sources: result.sources, 
        isPublicRecord: result.isPublicRecord, 
        timeline: result.timeline, 
        timestamp: new Date() 
      };
      setMessages(prev => prev.filter(m => !m.isSearching).concat(assistantMessage));
      
      // Check for alert matches in assistant response
      checkAlerts(result.text);
    } catch (error: any) {
      if (error.message === "KEY_RESET_REQUIRED") setHasKey(false);
      const errorMessage: Message = { id: (Date.now() + 1).toString(), role: 'assistant', mode: activeMode, content: "Archival connection lost. Verification required.", timestamp: new Date() };
      setMessages(prev => prev.filter(m => !m.isSearching).concat(errorMessage));
    } finally {
      setIsLoading(false);
    }
  };

  if (hasKey === false) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="fas fa-key text-indigo-600 text-2xl"></i>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Research Access Required</h2>
          <p className="text-slate-500 mb-8 text-sm leading-relaxed">High-fidelity grounding for declassified archives requires an authorized API key.</p>
          <button onClick={handleSelectKey} className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg transition-all">Enable Research Node</button>
        </div>
      </div>
    );
  }

  const getCardTheme = () => {
    if (activeMode === 'rti') return 'bg-white border-gray-100';
    if (activeMode === 'global') return 'bg-teal-50/30 border-teal-100';
    return 'bg-stone-100/50 border-stone-200';
  };

  const getInputTheme = () => {
    if (activeMode === 'rti') return 'border-indigo-100 focus:ring-indigo-500';
    if (activeMode === 'global') return 'border-teal-100 focus:ring-teal-500';
    return 'border-stone-400 focus:ring-stone-900 font-mono';
  };

  const getButtonTheme = () => {
    if (activeMode === 'rti') return 'bg-indigo-600 hover:bg-indigo-700';
    if (activeMode === 'global') return 'bg-teal-600 hover:bg-teal-700';
    return 'bg-stone-900 hover:bg-black';
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans selection:bg-indigo-100">
      <Header 
        onClear={handleClearChat} 
        onDownload={handleDownloadSession} 
        onOpenAlerts={() => setIsAlertsOpen(true)}
        activeMode={activeMode} 
        onModeChange={setActiveMode} 
      />

      {notification && (
        <div className={`fixed top-24 left-1/2 transform -translate-x-1/2 z-[60] px-6 py-3 rounded-2xl shadow-2xl border flex items-center space-x-3 animate-in slide-in-from-top duration-300 ${
          notification.type === 'alert' ? 'bg-amber-600 border-amber-500 text-white' : 'bg-emerald-600 border-emerald-500 text-white'
        }`}>
          <i className={`fas ${notification.type === 'alert' ? 'fa-exclamation-triangle' : 'fa-check-circle'}`}></i>
          <span className="text-sm font-bold tracking-tight">{notification.message}</span>
        </div>
      )}

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 flex flex-col">
        <div className={`rounded-2xl shadow-sm border p-6 mb-8 relative overflow-hidden transition-colors ${getCardTheme()}`}>
          <div className="absolute top-0 right-0 p-4 opacity-[0.03]">
            <i className={`fas ${activeMode === 'rti' ? 'fa-balance-scale' : activeMode === 'global' ? 'fa-globe-asia' : 'fa-folder-closed'} text-[12rem]`}></i>
          </div>
          <div className="relative z-10">
            <h2 className={`text-xl font-bold text-gray-800 mb-2 ${activeMode === 'declassified' ? 'font-mono tracking-tighter' : ''}`}>
              {activeMode === 'rti' ? 'Indian RTI Disclosure Search' : activeMode === 'global' ? 'Global Intelligence Research' : 'DECLASSIFIED ARCHIVE SEARCH'}
            </h2>
            <p className="text-sm text-gray-600 mb-4 leading-relaxed max-w-2xl">
              {activeMode === 'rti' ? 'Accessing Indian transparency records and governmental disclosures.' : activeMode === 'global' ? 'Aggregated intelligence from international institutions and global archives.' : 'Retrieved intelligence from FOIA releases, declassified military files, and sensitive historical disclosures.'}
            </p>
            <div className={`flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-wider ${activeMode === 'rti' ? 'text-indigo-600' : activeMode === 'global' ? 'text-teal-600' : 'text-stone-700'}`}>
              <span className="flex items-center"><i className="fas fa-satellite-dish mr-1.5"></i> Live Grounding</span>
              <span className="flex items-center"><i className="fas fa-file-pdf mr-1.5"></i> PDF Export</span>
              {activeMode === 'declassified' && <span className="flex items-center"><i className="fas fa-bell mr-1.5"></i> Archive Watchlist</span>}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 mb-28 min-h-[400px]">
          {currentMessages.length === 1 && activeMode === 'declassified' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {['CIA MKUltra details', 'Apollo 11 missing tapes', 'Operation Cyclone FOIA'].map((suggestion) => (
                <button 
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="p-4 bg-white border border-stone-200 rounded-xl text-left hover:border-stone-400 transition-all shadow-sm"
                >
                  <div className="text-[10px] font-bold text-stone-400 mb-1">PROMPT SUGGESTION</div>
                  <div className="text-sm font-mono text-stone-700">{suggestion}</div>
                </button>
              ))}
            </div>
          )}
          
          {currentMessages.map((msg) => (
            <ChatMessage 
              key={msg.id} 
              message={msg} 
              userQuery={msg.role === 'assistant' ? input : undefined} 
              onInitiateDraft={activeMode === 'rti' ? (context) => setDraftingContext(context) : undefined} 
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {draftingContext && <DraftingForm onCancel={() => setDraftingContext(null)} onSubmit={async (details) => { setDraftingContext(null); setIsLoading(true); setMessages(prev => [...prev, { id: 'd-l'+Date.now(), role: 'assistant', mode: 'rti', content: '', timestamp: new Date(), isSearching: true, isDraft: true }]); try { const draft = await rtiService.generateRTIDraft(draftingContext, details); setMessages(prev => prev.filter(m => !m.isSearching).concat({ id: 'd-'+Date.now(), role: 'assistant', mode: 'rti', content: draft, timestamp: new Date(), isDraft: true })); } catch { setMessages(prev => prev.filter(m => !m.isSearching)); } finally { setIsLoading(false); } }} />}

      {isAlertsOpen && (
        <AlertsManager 
          alerts={alerts}
          onAddAlert={handleAddAlert}
          onRemoveAlert={handleRemoveAlert}
          onClose={() => setIsAlertsOpen(false)}
        />
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-100 p-4 md:p-6 z-40">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={activeMode === 'rti' ? "Ask about public records..." : activeMode === 'global' ? "Research global facts..." : "Prompt for archive retrieval..."}
              className={`w-full bg-white border rounded-2xl py-4 pl-6 pr-24 focus:ring-2 outline-none transition-all shadow-lg font-medium ${getInputTheme()}`}
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !input.trim()} className={`absolute right-2 top-2 bottom-2 px-6 text-white rounded-xl font-bold flex items-center justify-center transition-all shadow-sm ${getButtonTheme()} disabled:bg-gray-200`}>
              {isLoading ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-chevron-right"></i>}
            </button>
          </form>
          <p className="text-center text-[9px] text-gray-400 mt-3 font-bold uppercase tracking-widest">Authorized Research Session Only</p>
        </div>
      </div>
    </div>
  );
};

export default App;
