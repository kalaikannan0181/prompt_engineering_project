import React from 'react';
import { 
  Sparkles, 
  Search, 
  Plus, 
  Download, 
  FileText, 
  RefreshCw, 
  CheckCircle2, 
  Award, 
  Layers, 
  Cpu, 
  HeartHandshake,
  UserCheck,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { SkillSummaryMetrics, SkillCategory } from '../types/skill.types';
import { ALL_CATEGORIES, CATEGORY_THEMES } from '../utils/colorThemes';

interface SkillSummaryHeaderProps {
  summary: SkillSummaryMetrics;
  candidateName?: string;
  candidateRole?: string;
  fileName?: string;
  fileType?: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: SkillCategory | 'All';
  onCategoryChange: (category: SkillCategory | 'All') => void;
  minConfidence: number;
  onMinConfidenceChange: (val: number) => void;
  onAddSkillClick: () => void;
  onExportClick: () => void;
  onViewTextClick: () => void;
  onResetClick: () => void;
}

export const SkillSummaryHeader: React.FC<SkillSummaryHeaderProps> = ({
  summary,
  candidateName,
  candidateRole,
  fileName,
  fileType,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  minConfidence,
  onMinConfidenceChange,
  onAddSkillClick,
  onExportClick,
  onViewTextClick,
  onResetClick,
}) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Candidate Profile & Document Info Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30 flex-shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-100">
                {candidateName || 'Extracted Skill Profile'}
              </h3>
              {candidateName && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Candidate Detected
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              {candidateRole ? `${candidateRole} • ` : ''}
              Source: <span className="text-slate-300 font-mono">{fileName || 'Document'}</span> {fileType ? `(${fileType})` : ''}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onViewTextClick}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-slate-200 text-xs font-medium transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            <span>Resume Text</span>
          </button>

          <button
            type="button"
            onClick={onAddSkillClick}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 border border-indigo-500/50 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Skill</span>
          </button>

          <button
            type="button"
            onClick={onExportClick}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-500/50 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Skills</span>
          </button>

          <button
            type="button"
            onClick={onResetClick}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 text-xs font-medium transition-all"
            title="Upload another resume"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Resume</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Total Skills Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/60 border border-slate-800/90 shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles className="w-12 h-12 text-indigo-400" />
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Total Skills
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              {summary.totalSkills}
            </span>
            <span className="text-[11px] text-slate-400">detected</span>
          </div>
          <p className="text-[11px] text-indigo-400 font-medium mt-1">Across 7 categories</p>
        </div>

        {/* Technical Skills Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/60 border border-slate-800/90 shadow-lg relative overflow-hidden group">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            Technical Skills
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-cyan-400 tracking-tight">
              {summary.technicalCount}
            </span>
            <span className="text-[11px] text-slate-400">
              ({summary.totalSkills > 0 ? Math.round((summary.technicalCount / summary.totalSkills) * 100) : 0}%)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium mt-1">Code, Cloud, DBs & Tools</p>
        </div>

        {/* Soft Skills Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/60 border border-slate-800/90 shadow-lg relative overflow-hidden group">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
            <HeartHandshake className="w-3.5 h-3.5 text-rose-400" />
            Soft Skills
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-rose-400 tracking-tight">
              {summary.softCount}
            </span>
            <span className="text-[11px] text-slate-400">
              ({summary.totalSkills > 0 ? Math.round((summary.softCount / summary.totalSkills) * 100) : 0}%)
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium mt-1">Leadership, Agile & Teamwork</p>
        </div>

        {/* Average AI Confidence Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/60 border border-slate-800/90 shadow-lg relative overflow-hidden group">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            Avg AI Match
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">
              {summary.averageConfidence}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${summary.averageConfidence}%` }}
            />
          </div>
        </div>

        {/* Top Category Card */}
        <div className="col-span-2 sm:col-span-2 lg:col-span-1 p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/60 border border-slate-800/90 shadow-lg relative overflow-hidden group">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            Dominant Domain
          </div>
          <div className="mt-2">
            <span className="text-base font-bold text-purple-300 block truncate">
              {summary.topCategory}
            </span>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              {summary.categoryCounts[summary.topCategory] || 0} skills detected
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search detected skills (e.g. Python, Docker, Agile)..."
              className="w-full pl-10 pr-9 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Confidence Slider Filter */}
          <div className="flex items-center gap-3 w-full sm:w-auto bg-slate-950/80 border border-slate-800 px-4 py-2 rounded-xl text-xs">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <div className="flex items-center gap-2 w-full sm:w-44">
              <span className="text-slate-400 text-nowrap">Min Confidence:</span>
              <span className="text-indigo-400 font-mono font-bold text-nowrap">{minConfidence}%</span>
              <input
                type="range"
                min={50}
                max={95}
                step={5}
                value={minConfidence}
                onChange={(e) => onMinConfidenceChange(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar">
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
              selectedCategory === 'All'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            All Categories ({summary.totalSkills})
          </button>

          {ALL_CATEGORIES.map((cat) => {
            const count = summary.categoryCounts[cat] || 0;
            const theme = CATEGORY_THEMES[cat];
            const isSelected = selectedCategory === cat;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  isSelected
                    ? `${theme.badgeBg} ${theme.badgeText} border ${theme.badgeBorder} ring-1 ring-indigo-500/40`
                    : 'bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <span>{cat}</span>
                <span className={`px-1.5 py-0.2 text-[10px] rounded-md font-mono ${
                  isSelected ? 'bg-indigo-500/20 text-indigo-200' : 'bg-slate-900 text-slate-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
