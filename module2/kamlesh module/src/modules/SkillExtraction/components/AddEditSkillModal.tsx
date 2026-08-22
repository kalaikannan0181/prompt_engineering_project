import React, { useState, useEffect } from 'react';
import { X, Sparkles, Plus, Check } from 'lucide-react';
import { ExtractedSkill, SkillCategory } from '../types/skill.types';
import { ALL_CATEGORIES } from '../utils/colorThemes';

interface AddEditSkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (skillData: Partial<ExtractedSkill>) => void;
  editingSkill?: ExtractedSkill | null;
  defaultCategory?: SkillCategory;
}

export const AddEditSkillModal: React.FC<AddEditSkillModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSkill,
  defaultCategory,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming Languages');
  const [confidence, setConfidence] = useState(90);
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'>('Intermediate');
  const [contextSnippet, setContextSnippet] = useState('');

  useEffect(() => {
    if (editingSkill) {
      setName(editingSkill.name);
      setCategory(editingSkill.category);
      setConfidence(editingSkill.confidence);
      setLevel(editingSkill.level || 'Intermediate');
      setContextSnippet(editingSkill.contextSnippet || '');
    } else {
      setName('');
      setCategory(defaultCategory || 'Programming Languages');
      setConfidence(88);
      setLevel('Intermediate');
      setContextSnippet('');
    }
  }, [editingSkill, defaultCategory, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: editingSkill?.id,
      name: name.trim(),
      category,
      confidence,
      level,
      contextSnippet: contextSnippet.trim() || undefined,
      occurrences: editingSkill ? editingSkill.occurrences : 1,
      isCustom: editingSkill ? editingSkill.isCustom : true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden space-y-5 p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">
                {editingSkill ? 'Edit Extracted Skill' : 'Add New Custom Skill'}
              </h3>
              <p className="text-xs text-slate-400">
                {editingSkill ? 'Modify taxonomy details & confidence score' : 'Manually add a skill tag to candidate profile'}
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Skill Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Skill Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. GraphQL, PyTorch, Docker, Leadership..."
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Skill Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Confidence Slider */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                AI Confidence Score
              </label>
              <span className="text-sm font-mono font-bold text-indigo-400">{confidence}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={99}
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          {/* Level Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Proficiency Level
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['Beginner', 'Intermediate', 'Advanced', 'Expert'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`py-2 rounded-xl text-xs font-medium border transition-all ${
                    level === lvl
                      ? 'bg-indigo-600 border-indigo-500 text-white font-bold shadow-md shadow-indigo-600/30'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Context Snippet */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Context Snippet (Optional)
            </label>
            <input
              type="text"
              value={contextSnippet}
              onChange={(e) => setContextSnippet(e.target.value)}
              placeholder="e.g. Demonstrated experience in work experience section"
              className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 rounded-xl hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {editingSkill ? 'Save Changes' : 'Add Skill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
