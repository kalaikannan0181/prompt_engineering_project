import React from 'react';
import { BarChart3 } from 'lucide-react';
import { SkillSummaryMetrics, SkillCategory } from '../types/skill.types';
import { ALL_CATEGORIES, CATEGORY_THEMES } from '../utils/colorThemes';

interface CategoryBreakdownChartProps {
  summary: SkillSummaryMetrics;
  onCategoryClick?: (cat: SkillCategory) => void;
}

export const CategoryBreakdownChart: React.FC<CategoryBreakdownChartProps> = ({
  summary,
  onCategoryClick,
}) => {
  const total = summary.totalSkills || 1;

  return (
    <div className="p-5 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-lg space-y-4 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-indigo-400" />
          <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Skill Stack Composition & Category Breakdown
          </h4>
        </div>
        <span className="text-xs text-slate-500">
          Proportional representation across 7 domains
        </span>
      </div>

      {/* Multi-segment stacked progress bar */}
      <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden flex p-0.5 border border-slate-800 shadow-inner">
        {ALL_CATEGORIES.map((cat) => {
          const count = summary.categoryCounts[cat] || 0;
          if (count === 0) return null;
          const pct = (count / total) * 100;
          const theme = CATEGORY_THEMES[cat];

          return (
            <div
              key={cat}
              onClick={() => onCategoryClick && onCategoryClick(cat)}
              className={`h-full bg-gradient-to-r ${theme.gradient} transition-all duration-500 hover:opacity-85 cursor-pointer first:rounded-l-full last:rounded-r-full relative group`}
              style={{ width: `${pct}%` }}
              title={`${cat}: ${count} skills (${Math.round(pct)}%)`}
            />
          );
        })}
      </div>

      {/* Category Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
        {ALL_CATEGORIES.map((cat) => {
          const count = summary.categoryCounts[cat] || 0;
          const pct = Math.round((count / total) * 100);
          const theme = CATEGORY_THEMES[cat];

          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryClick && onCategoryClick(cat)}
              className={`p-2.5 rounded-xl text-left border transition-all duration-200 group ${
                count > 0
                  ? 'bg-slate-950/60 hover:bg-slate-950 border-slate-800 hover:border-indigo-500/40'
                  : 'bg-slate-950/20 border-slate-900 opacity-40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${theme.gradient}`} />
                <span className="text-[10px] font-mono text-slate-500">{pct}%</span>
              </div>
              <p className="text-[11px] font-medium text-slate-300 truncate group-hover:text-slate-100">
                {cat}
              </p>
              <p className="text-xs font-bold text-slate-100 font-mono mt-0.5">
                {count} <span className="text-[10px] font-normal text-slate-500">skills</span>
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
