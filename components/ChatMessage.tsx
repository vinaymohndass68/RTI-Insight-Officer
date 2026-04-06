
import React from 'react';
import { Message } from '../types';
import { jsPDF } from 'jspdf';

interface ChatMessageProps {
  message: Message;
  userQuery?: string;
  onInitiateDraft?: (context: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, userQuery, onInitiateDraft }) => {
  const isUser = message.role === 'user';
  const isGlobal = message.mode === 'global';
  const isDeclassified = message.mode === 'declassified';

  const downloadAsPDF = () => {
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
    const lineHeight = 7;

    const checkPageBreak = (neededSpace: number) => {
      if (cursorY + neededSpace > pageHeight - margin - 15) {
        doc.addPage();
        cursorY = margin + 10;
        return true;
      }
      return false;
    };

    // Theme Color Logic
    let headerColor = [49, 46, 129]; // Indigo (RTI)
    if (isGlobal) headerColor = [13, 148, 136]; // Teal (Global)
    if (isDeclassified) headerColor = [28, 25, 23]; // Dark Stone/Black (Declassified)

    doc.setFillColor(headerColor[0], headerColor[1], headerColor[2]);
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    
    let title = 'RTI DISCLOSURE REPORT';
    if (isGlobal) title = 'GLOBAL INTELLIGENCE BRIEF';
    if (isDeclassified) title = 'TOP SECRET // DECLASSIFIED';
    if (message.isDraft) title = 'RTI APPLICATION DRAFT';
    
    doc.text(title, margin, 25);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    let subtitle = 'OFFICIAL TRANSPARENCY DISCLOSURE | INDIAN RTI ACT';
    if (isGlobal) subtitle = 'SYSTEM RESEARCH DATA | INTERNATIONAL SOURCES';
    if (isDeclassified) subtitle = 'ARCHIVAL DATASET | FOR PUBLIC DISSEMINATION';
    doc.text(subtitle, margin, 32);
    
    cursorY = 55;
    doc.setTextColor(120, 120, 120);
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toLocaleString()}`, margin, cursorY);
    doc.text(`Ref ID: ${message.id.slice(-8).toUpperCase()}`, pageWidth - margin, cursorY, { align: 'right' });
    cursorY += 15;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(headerColor[0], headerColor[1], headerColor[2]);
    doc.text(isDeclassified ? "EXTRACTED ARCHIVE CONTENT:" : "EXECUTIVE SUMMARY:", margin, cursorY);
    cursorY += 10;

    // Content formatting
    doc.setFont(isDeclassified ? 'courier' : 'helvetica', 'normal');
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(isDeclassified ? 10 : 10.5);
    
    const cleanContent = message.content
      .replace(/₹/g, 'Rs. ')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/#/g, '')
      .trim();

    const textLines = doc.splitTextToSize(cleanContent, maxWidth);
    textLines.forEach((line: string) => {
      checkPageBreak(lineHeight);
      doc.text(line.trim(), margin, cursorY);
      cursorY += lineHeight;
    });

    if (message.timeline && message.timeline.length > 0) {
      cursorY += 10;
      checkPageBreak(25);
      doc.setFont('helvetica', 'bold');
      doc.text("DOCUMENT CHRONOLOGY:", margin, cursorY);
      cursorY += 10;
      message.timeline.forEach((event) => {
        checkPageBreak(15);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(`• ${event.date}`, margin, cursorY);
        cursorY += 6;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        const descLines = doc.splitTextToSize(event.description, maxWidth - 10);
        descLines.forEach((l: string) => {
          checkPageBreak(6);
          doc.text(l, margin + 5, cursorY);
          cursorY += 6;
        });
        cursorY += 2;
      });
    }

    const totalPages = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(180, 180, 180);
      doc.text(`Declassified Insight Node | Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    }

    doc.save(`Archive_File_${message.id.slice(-8)}.pdf`);
  };

  const getRoleIcon = () => {
    if (isGlobal) return 'fa-atlas';
    if (isDeclassified) return 'fa-file-shield';
    return 'fa-user-tie';
  };

  const getRoleLabel = () => {
    if (isUser) return 'RESEARCHER';
    if (isGlobal) return 'GLOBAL ANALYST';
    if (isDeclassified) return 'CHIEF ARCHIVIST';
    return 'RTI OFFICER';
  };

  const getThemeClass = () => {
    if (isUser) {
      if (isGlobal) return 'bg-teal-600 border-teal-500 text-white rounded-tr-none';
      if (isDeclassified) return 'bg-stone-800 border-stone-700 text-white rounded-tr-none font-mono';
      return 'bg-indigo-600 border-indigo-500 text-white rounded-tr-none';
    }
    return isDeclassified 
      ? 'bg-stone-50 text-stone-900 border-stone-300 rounded-tl-none font-mono' 
      : 'bg-white text-gray-800 border-gray-100 rounded-tl-none';
  };

  const getAccentColor = () => {
    if (isGlobal) return 'text-teal-600 bg-teal-100';
    if (isDeclassified) return 'text-stone-700 bg-stone-200';
    return 'text-indigo-600 bg-indigo-100';
  };

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] md:max-w-[70%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center mb-1 space-x-2">
          {!isUser && (
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shadow-sm ${getAccentColor()}`}>
              <i className={`fas ${getRoleIcon()} text-xs`}></i>
            </div>
          )}
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            {getRoleLabel()}
          </span>
        </div>

        <div className={`px-5 py-4 rounded-2xl shadow-sm border transition-all relative ${getThemeClass()}`}>
          {isDeclassified && !isUser && (
            <div className="absolute -top-2 -right-2 bg-stone-900 text-[8px] font-black text-white px-2 py-0.5 rounded transform rotate-3 shadow-md z-10 border border-stone-700">
              DECLASSIFIED
            </div>
          )}

          {message.isSearching ? (
            <div className="flex items-center space-x-2 py-2">
              <span className={`w-2 h-2 rounded-full animate-bounce ${isGlobal ? 'bg-teal-400' : isDeclassified ? 'bg-stone-400' : 'bg-indigo-400'}`}></span>
              <span className={`w-2 h-2 rounded-full animate-bounce delay-75 ${isGlobal ? 'bg-teal-400' : isDeclassified ? 'bg-stone-400' : 'bg-indigo-400'}`}></span>
              <span className="text-xs font-bold text-gray-400 ml-2 italic">Scanning Archives...</span>
            </div>
          ) : (
            <>
              {message.isPublicRecord && !isUser && (
                <div className={`flex items-center space-x-2 mb-3 px-3 py-1 border rounded-full inline-flex ${isGlobal ? 'bg-teal-50 border-teal-100 text-teal-700' : isDeclassified ? 'bg-stone-100 border-stone-200 text-stone-800' : 'bg-indigo-50 border-indigo-100 text-indigo-700'}`}>
                  <i className={`fas ${isDeclassified ? 'fa-folder-open' : 'fa-check-circle'} text-[10px]`}></i>
                  <span className="text-[10px] font-bold uppercase tracking-widest">
                    {isDeclassified ? 'Archival Match' : 'Record Verified'}
                  </span>
                </div>
              )}

              <div className={`prose prose-sm max-w-none prose-p:leading-relaxed whitespace-pre-wrap ${isDeclassified ? 'text-stone-800 text-[13px] leading-tight tracking-tight' : 'text-sm'}`}>
                {message.content}
              </div>

              {message.timeline && message.timeline.length > 0 && !isUser && (
                <div className="mt-6 border-t border-gray-100 pt-4">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center">
                    <i className="fas fa-calendar-alt mr-2"></i> File Timeline
                  </h4>
                  <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:h-full before:w-0.5 before:bg-gray-100">
                    {message.timeline.map((event, idx) => (
                      <div key={idx} className="relative pl-8">
                        <div className={`absolute left-0 top-1 w-4 h-4 rounded-full bg-white border-2 ${isGlobal ? 'border-teal-400' : isDeclassified ? 'border-stone-800' : 'border-indigo-400'}`}></div>
                        <div className={`text-[10px] font-bold ${isGlobal ? 'text-teal-600' : isDeclassified ? 'text-stone-900' : 'text-indigo-600'}`}>{event.date}</div>
                        <div className="text-xs text-gray-600 font-medium">{event.description}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {!isUser && !message.isSearching && (
                <div className="mt-5 flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                  <button
                    onClick={downloadAsPDF}
                    className={`flex items-center text-[10px] font-bold px-4 py-2.5 rounded-xl border transition-all uppercase tracking-widest shadow-sm ${
                      isGlobal ? 'text-white bg-teal-600 border-teal-600 hover:bg-teal-700' : 
                      isDeclassified ? 'text-white bg-stone-900 border-stone-900 hover:bg-black' : 
                      'text-white bg-indigo-600 border-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    <i className="fas fa-file-pdf mr-2"></i> Save Official File
                  </button>

                  {message.mode === 'rti' && onInitiateDraft && !message.isDraft && (
                    <button
                      onClick={() => onInitiateDraft(message.content)}
                      className="flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 px-4 py-2.5 rounded-xl border border-amber-200 transition-all uppercase tracking-widest shadow-sm"
                    >
                      <i className="fas fa-edit mr-2"></i> Prepare RTI Draft
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.sources.map((source, idx) => (
              <a
                key={idx}
                href={source.uri}
                target="_blank"
                rel="noopener noreferrer"
                className={`text-[10px] font-bold text-gray-500 bg-white border border-gray-200 px-3 py-1.5 rounded-lg transition-all shadow-sm ${
                  isDeclassified ? 'hover:text-stone-900 hover:border-stone-400' : 'hover:text-indigo-600 hover:border-indigo-200'
                }`}
              >
                <i className="fas fa-search-plus mr-1 opacity-50"></i> {source.title.length > 35 ? source.title.slice(0, 35) + '...' : source.title}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
