import React, { useState } from 'react';
import { X, Download, FileCode, FileSpreadsheet, FileText, Copy, Printer, Check } from 'lucide-react';
import { ParseResult } from '../types/skill.types';
import { 
  exportToJSON, 
  exportToCSV, 
  exportToTextFile, 
  copyFormattedTextToClipboard, 
  formatSkillsAsText 
} from '../utils/exportUtils';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  parseResult: ParseResult;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  parseResult,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'formats'>('formats');

  if (!isOpen) return null;

  const handleCopy = async () => {
    const success = await copyFormattedTextToClipboard(parseResult);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    const printContent = formatSkillsAsText(parseResult);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Skill Extraction Profile Report - ${parseResult.fileName}</title>
            <style>
              body { font-family: system-ui, -apple-system, sans-serif; padding: 30px; line-height: 1.6; color: #1e293b; }
              h1 { color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
              h2 { color: #0284c7; margin-top: 24px; font-size: 16px; border-left: 4px solid #38bdf8; padding-left: 8px; }
              pre { background: #f8fafc; padding: 16px; border-radius: 8px; font-family: monospace; white-space: pre-wrap; }
              ul { list-style-type: square; }
              .badge { display: inline-block; background: #e0e7ff; color: #3730a3; padding: 2px 8px; border-radius: 999px; font-size: 12px; margin-left: 8px; }
            </style>
          </head>
          <body>
            <pre>${printContent}</pre>
            <script>
              window.onload = function() { window.print(); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden space-y-5 p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">
                Export Extracted Skills
              </h3>
              <p className="text-xs text-slate-400">
                Download or copy candidate skill taxonomy in multiple standard formats
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="flex p-1 bg-slate-950 border border-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('formats')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'formats'
                ? 'bg-slate-800 text-slate-100 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Download Formats
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === 'preview'
                ? 'bg-slate-800 text-slate-100 shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Formatted Text Preview
          </button>
        </div>

        {activeTab === 'formats' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* JSON Export Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-indigo-500/50 transition-all space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                  <FileCode className="w-4 h-4" /> JSON Payload (.json)
                </div>
                <p className="text-xs text-slate-400">
                  Full structured JSON schema including metadata, confidence metrics, and category taxonomy.
                </p>
              </div>
              <button
                type="button"
                onClick={() => exportToJSON(parseResult)}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download JSON
              </button>
            </div>

            {/* CSV Export Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/50 transition-all space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <FileSpreadsheet className="w-4 h-4" /> CSV Spreadsheet (.csv)
                </div>
                <p className="text-xs text-slate-400">
                  Tabular CSV data ready to import into Microsoft Excel, Google Sheets, or ATS software.
                </p>
              </div>
              <button
                type="button"
                onClick={() => exportToCSV(parseResult)}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download CSV
              </button>
            </div>

            {/* Plain Text File Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 transition-all space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                  <FileText className="w-4 h-4" /> Formatted Text (.txt)
                </div>
                <p className="text-xs text-slate-400">
                  Formatted bullet points grouped by domain suitable for resume inclusion.
                </p>
              </div>
              <button
                type="button"
                onClick={() => exportToTextFile(parseResult)}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" /> Download TXT
              </button>
            </div>

            {/* Quick Actions Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
                  <Copy className="w-4 h-4" /> Quick Actions
                </div>
                <p className="text-xs text-slate-400">
                  Copy formatted text directly to clipboard or trigger PDF print report.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-purple-400" />}
                  {copied ? 'Copied!' : 'Copy Text'}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer"
                  title="Print / PDF Report"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Preview Tab */
          <div className="space-y-3">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl max-h-64 overflow-y-auto font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
              {formatSkillsAsText(parseResult)}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied to Clipboard!' : 'Copy Formatted Text'}
              </button>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
