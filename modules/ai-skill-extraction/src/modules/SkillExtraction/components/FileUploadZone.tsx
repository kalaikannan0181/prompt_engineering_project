import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileText, 
  Sparkles, 
  FileType, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  Zap, 
  Code2, 
  Terminal,
  Cpu,
  GraduationCap
} from 'lucide-react';
import { SAMPLE_RESUMES, SampleResume } from '../services/sampleResumes';

interface FileUploadZoneProps {
  onFileSelected: (file: File) => void;
  onSampleSelected: (sample: SampleResume) => void;
  onTextPasted: (text: string, title: string) => void;
  isLoading: boolean;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  onFileSelected,
  onSampleSelected,
  onTextPasted,
  isLoading,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [pastedText, setPastedText] = useState('');
  const [pastedTitle, setPastedTitle] = useState('Pasted Resume');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isLoading) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const validateAndProcessFile = (file: File) => {
    setErrorMessage(null);
    const validExtensions = ['.pdf', '.docx', '.txt', '.md'];
    const hasValidExt = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

    if (!hasValidExt) {
      setErrorMessage('Please upload a valid PDF (.pdf), Word (.docx), or Text (.txt) file.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 15MB maximum limit.');
      return;
    }

    onFileSelected(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (isLoading) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const handlePastedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText.trim()) {
      setErrorMessage('Please paste or type resume content before extracting.');
      return;
    }
    setErrorMessage(null);
    onTextPasted(pastedText, pastedTitle || 'Pasted Resume');
  };

  const getSampleIcon = (id: string) => {
    switch (id) {
      case 'fullstack': return <Code2 className="w-5 h-5 text-indigo-400" />;
      case 'aiml': return <Cpu className="w-5 h-5 text-cyan-400" />;
      case 'devops': return <Terminal className="w-5 h-5 text-emerald-400" />;
      case 'fresher': return <GraduationCap className="w-5 h-5 text-amber-400" />;
      default: return <Sparkles className="w-5 h-5 text-purple-400" />;
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8 animate-fadeIn">
      {/* Module Title Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          AI-Powered NLP Extraction Engine
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Extract Skills from <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">Resume & CV</span>
        </h2>
        <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
          Upload any PDF or DOCX resume to automatically detect, classify, and score technical & soft skills with instant confidence metrics.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center">
        <div className="inline-flex p-1 bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-800 shadow-inner">
          <button
            type="button"
            onClick={() => { setActiveTab('upload'); setErrorMessage(null); }}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'upload'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            Upload Document (PDF / DOCX)
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('paste'); setErrorMessage(null); }}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'paste'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Paste Resume Text
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Upload Zone */}
      {activeTab === 'upload' ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative group cursor-pointer rounded-2xl border-2 border-dashed transition-all duration-300 p-8 sm:p-12 text-center overflow-hidden ${
            isDragOver
              ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01] shadow-2xl shadow-indigo-500/20'
              : 'border-slate-700/80 hover:border-indigo-500/60 bg-slate-900/60 hover:bg-slate-900/90 shadow-xl'
          }`}
        >
          {/* Subtle background glow */}
          <div className="absolute -inset-px bg-gradient-to-r from-indigo-500/10 via-cyan-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            onChange={handleFileInputChange}
            className="hidden"
            disabled={isLoading}
          />

          <div className="relative z-10 flex flex-col items-center space-y-4">
            <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${
              isDragOver ? 'bg-indigo-500 text-white' : 'bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 text-indigo-400'
            }`}>
              <UploadCloud className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>

            <div className="space-y-1.5">
              <p className="text-base sm:text-lg font-semibold text-slate-200">
                Drag and drop your resume here, or <span className="text-indigo-400 underline decoration-indigo-400/50 underline-offset-4 group-hover:text-indigo-300">browse files</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-400">
                Supports PDF, DOCX (Word), and TXT formats up to 15MB
              </p>
            </div>

            {/* Badges for supported formats */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/80 text-slate-300 text-xs font-mono">
                <FileType className="w-3.5 h-3.5 text-rose-400" /> PDF Document
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/80 text-slate-300 text-xs font-mono">
                <FileType className="w-3.5 h-3.5 text-blue-400" /> DOCX Word
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/80 text-slate-300 text-xs font-mono">
                <FileType className="w-3.5 h-3.5 text-emerald-400" /> Plain Text (.txt)
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Paste Resume Tab */
        <form onSubmit={handlePastedSubmit} className="space-y-4 p-6 bg-slate-900/70 border border-slate-800 rounded-2xl shadow-xl">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Resume / Candidate Title (Optional)
            </label>
            <input
              type="text"
              value={pastedTitle}
              onChange={(e) => setPastedTitle(e.target.value)}
              placeholder="e.g. Senior Software Engineer Resume"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Resume / CV Text Content
            </label>
            <textarea
              rows={8}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste the raw text of your resume or CV here including technical skills, work experience, projects, and competencies..."
              className="w-full p-4 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-200 text-sm font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setPastedText('')}
              className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={isLoading || !pastedText.trim()}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-xl shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Analyze & Extract Skills
            </button>
          </div>
        </form>
      )}

      {/* 1-Click Sample Resumes Section */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
              Quick Test: Try Pre-Loaded Sample Resumes
            </h3>
          </div>
          <span className="text-xs text-slate-500 hidden sm:inline">Click any card to run instant AI extraction</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {SAMPLE_RESUMES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSampleSelected(sample)}
              disabled={isLoading}
              className="group relative text-left p-4 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition-all duration-200 hover:-translate-y-0.5 shadow-lg flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="p-2 rounded-lg bg-slate-800 border border-slate-700/60 group-hover:scale-105 transition-transform">
                    {getSampleIcon(sample.id)}
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700/50">
                    {sample.level}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-200 group-hover:text-indigo-300 transition-colors">
                    {sample.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {sample.description}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-indigo-400 group-hover:text-indigo-300 font-medium">
                <span>Run AI Parser</span>
                <span className="transform group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
