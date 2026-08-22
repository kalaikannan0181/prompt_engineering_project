import React, { useState } from 'react';
import { X, Code2, Copy, Check, Layers, Sparkles } from 'lucide-react';

interface IntegrationGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IntegrationGuideModal: React.FC<IntegrationGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const importCode = `import { SkillExtractionModule } from './modules/SkillExtraction';

function StudentPortalPage() {
  const handleSkillsExtracted = (parseResult) => {
    console.log('Extracted skills:', parseResult.skills);
    console.log('Summary metrics:', parseResult.summary);
    // Send payload to backend database or next module
  };

  return (
    <div className="container mx-auto py-8">
      <SkillExtractionModule
        onSkillsExtracted={handleSkillsExtracted}
        theme="dark"
      />
    </div>
  );
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">
                Integration Guide (3-Module Portal Setup)
              </h3>
              <p className="text-xs text-slate-400">
                How to integrate the AI Skill Extraction Module into your website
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-300">
          {/* Overview */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Independent Modular Design
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              The AI Skill Extraction Module is completely decoupled and self-contained inside <code className="text-indigo-300 font-mono">src/modules/SkillExtraction/</code>. It exposes a clean React component interface with optional props for callbacks, theme, and initial data.
            </p>
          </div>

          {/* Quick Import Snippet */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 font-mono">
                Component Usage (React JSX)
              </span>
              <button
                type="button"
                onClick={() => handleCopy(importCode, 'import')}
                className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300"
              >
                {copiedCode === 'import' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCode === 'import' ? 'Copied' : 'Copy Snippet'}
              </button>
            </div>
            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs text-indigo-200 overflow-x-auto leading-relaxed">
              {importCode}
            </pre>
          </div>

          {/* Component Props Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              Available Module Props
            </h4>
            <div className="border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 font-mono">
                  <tr>
                    <th className="p-2.5">Prop</th>
                    <th className="p-2.5">Type</th>
                    <th className="p-2.5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                  <tr>
                    <td className="p-2.5 text-indigo-300 font-bold">onSkillsExtracted</td>
                    <td className="p-2.5 text-slate-400">(result: ParseResult) =&gt; void</td>
                    <td className="p-2.5 text-slate-300 font-sans">Fired when extraction completes or skills are updated</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-indigo-300 font-bold">initialData</td>
                    <td className="p-2.5 text-slate-400">ParseResult</td>
                    <td className="p-2.5 text-slate-300 font-sans">Pre-populate extracted skills state</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-indigo-300 font-bold">theme</td>
                    <td className="p-2.5 text-slate-400">'dark' | 'light'</td>
                    <td className="p-2.5 text-slate-300 font-sans">Override component theme styling</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 text-indigo-300 font-bold">className</td>
                    <td className="p-2.5 text-slate-400">string</td>
                    <td className="p-2.5 text-slate-300 font-sans">Custom Tailwind CSS class names</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow transition-colors"
          >
            Got It!
          </button>
        </div>
      </div>
    </div>
  );
};
