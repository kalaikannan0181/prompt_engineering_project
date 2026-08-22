import React, { useState } from 'react';
import { 
  Pencil, 
  Trash2, 
  Info, 
  Check, 
  Sparkles, 
  Repeat, 
  UserCheck, 
  Zap,
  Tag
} from 'lucide-react';
import { ExtractedSkill } from '../types/skill.types';
import { CATEGORY_THEMES, getConfidenceBadgeColor } from '../utils/colorThemes';

interface SkillCardProps {
  skill: ExtractedSkill;
  onEdit: (skill: ExtractedSkill) => void;
  onDelete: (skillId: string) => void;
}

export const SkillCard: React.FC<SkillCardProps> = ({ skill, onEdit, onDelete }) => {
  const [showSnippet, setShowSnippet] = useState(false);
  const theme = CATEGORY_THEMES[skill.category] || CATEGORY_THEMES['Other Skills'];
  const confidenceBadge = getConfidenceBadgeColor(skill.confidence);

  return (
    <div className={`group relative p-3.5 sm:p-4 rounded-xl bg-slate-900/80 hover:bg-slate-900 border ${theme.badgeBorder} hover:border-indigo-500/50 shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between space-y-3`}>
      {/* Top row: Skill Name & Action Buttons */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-sm font-bold text-slate-100 group-hover:text-indigo-300 transition-colors truncate">
              {skill.name}
            </h4>
            {skill.isCustom && (
              <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono border border-purple-500/30">
                Custom
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
              {skill.category}
            </span>
            {skill.level && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-800 text-slate-400 border border-slate-700">
                {skill.level}
              </span>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
          {skill.contextSnippet && (
            <button
              type="button"
              onClick={() => setShowSnippet(!showSnippet)}
              title="View where this skill was found in resume text"
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                showSnippet ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onEdit(skill)}
            title="Edit Skill"
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-slate-800 text-xs transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(skill.id)}
            title="Delete Skill"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 text-xs transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Confidence Score Bar */}
      <div className="space-y-1 pt-1 border-t border-slate-800/80">
        <div className="flex justify-between items-center text-xs">
          <span className="text-[11px] text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            AI Confidence
          </span>
          <div className="flex items-center gap-1.5">
            {skill.occurrences > 1 && (
              <span className="text-[10px] text-slate-500 font-mono flex items-center gap-0.5">
                <Repeat className="w-3 h-3" /> {skill.occurrences}x
              </span>
            )}
            <span className={`font-mono font-bold text-xs ${confidenceBadge.text}`}>
              {skill.confidence}%
            </span>
          </div>
        </div>

        <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full ${confidenceBadge.barColor} rounded-full transition-all duration-300`}
            style={{ width: `${skill.confidence}%` }}
          />
        </div>
      </div>

      {/* Popover Context Snippet */}
      {showSnippet && skill.contextSnippet && (
        <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300 space-y-1 animate-fadeIn">
          <p className="font-semibold text-indigo-400 text-[10px] uppercase tracking-wider">
            Source Context Snippet:
          </p>
          <p className="italic font-sans text-slate-300 leading-normal">
            "{skill.contextSnippet}"
          </p>
        </div>
      )}
    </div>
  );
};
