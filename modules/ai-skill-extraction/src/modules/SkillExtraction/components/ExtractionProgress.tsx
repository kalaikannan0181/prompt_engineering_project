import React from 'react';
import { Sparkles, FileSearch, BrainCircuit, CheckCircle2, Cpu } from 'lucide-react';

interface ExtractionProgressProps {
  currentStep: number; // 0 to 3
  progressPercent: number; // 0 to 100
  fileName?: string;
}

const STEPS = [
  {
    icon: FileSearch,
    title: 'Reading Document Stream',
    desc: 'Extracting text layer and parsing multi-page document structure',
  },
  {
    icon: Cpu,
    title: 'Tokenizing & Structural NLP',
    desc: 'Normalizing vocabulary, detecting work experience & skills sections',
  },
  {
    icon: BrainCircuit,
    title: 'AI Skill Taxonomy Classifier',
    desc: 'Matching 400+ technical & soft skills across 7 specialized domains',
  },
  {
    icon: Sparkles,
    title: 'Scoring Confidence & Context',
    desc: 'Evaluating mention frequency, positioning weight, and source snippets',
  },
];

export const ExtractionProgress: React.FC<ExtractionProgressProps> = ({
  currentStep,
  progressPercent,
  fileName,
}) => {
  return (
    <div className="w-full max-w-2xl mx-auto p-8 bg-slate-900/90 backdrop-blur-xl border border-indigo-500/30 rounded-2xl shadow-2xl space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 animate-pulse-glow">
          <BrainCircuit className="w-8 h-8 animate-spin" style={{ animationDuration: '6s' }} />
        </div>
        <h3 className="text-xl font-bold text-slate-100">
          AI Skill Extractor in Progress
        </h3>
        {fileName && (
          <p className="text-xs text-slate-400 font-mono truncate max-w-md mx-auto">
            Processing: <span className="text-indigo-300">{fileName}</span>
          </p>
        )}
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-indigo-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping inline-block" />
            Analyzing Document
          </span>
          <span className="text-slate-300 font-mono">{progressPercent}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/60">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-purple-500 rounded-full transition-all duration-300 shadow-sm shadow-indigo-500/50"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Stepper */}
      <div className="space-y-3.5 pt-2">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <div
              key={step.title}
              className={`flex items-start gap-3.5 p-3 rounded-xl transition-all duration-200 ${
                isCurrent
                  ? 'bg-indigo-500/10 border border-indigo-500/30 translate-x-1'
                  : isDone
                  ? 'bg-slate-800/40 border border-slate-800 opacity-80'
                  : 'opacity-40'
              }`}
            >
              <div className={`mt-0.5 p-2 rounded-lg flex items-center justify-center ${
                isDone
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : isCurrent
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 animate-pulse'
                  : 'bg-slate-800 text-slate-500'
              }`}>
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>

              <div className="space-y-0.5 flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className={`text-xs sm:text-sm font-semibold ${
                    isCurrent ? 'text-indigo-300' : isDone ? 'text-slate-200' : 'text-slate-500'
                  }`}>
                    {step.title}
                  </p>
                  {isCurrent && (
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
