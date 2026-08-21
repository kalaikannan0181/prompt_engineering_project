import React, { useState } from 'react';
import { 
  Code2, 
  Layers, 
  Database, 
  Cloud, 
  Wrench, 
  HeartHandshake, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  FolderOpen 
} from 'lucide-react';
import { ExtractedSkill, SkillCategory } from '../types/skill.types';
import { CATEGORY_THEMES, ALL_CATEGORIES } from '../utils/colorThemes';
import { SkillCard } from './SkillCard';

interface SkillCategoryGridProps {
  skills: ExtractedSkill[];
  selectedCategory: SkillCategory | 'All';
  onEditSkill: (skill: ExtractedSkill) => void;
  onDeleteSkill: (skillId: string) => void;
  onAddSkillToCategory: (category: SkillCategory) => void;
}

export const SkillCategoryGrid: React.FC<SkillCategoryGridProps> = ({
  skills,
  selectedCategory,
  onEditSkill,
  onDeleteSkill,
  onAddSkillToCategory,
}) => {
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  const toggleCategoryCollapse = (category: string) => {
    setCollapsedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const getCategoryIcon = (categoryName: SkillCategory) => {
    switch (categoryName) {
      case 'Programming Languages': return <Code2 className="w-4 h-4 text-violet-400" />;
      case 'Frameworks & Libraries': return <Layers className="w-4 h-4 text-cyan-400" />;
      case 'Databases': return <Database className="w-4 h-4 text-emerald-400" />;
      case 'Cloud/DevOps': return <Cloud className="w-4 h-4 text-sky-400" />;
      case 'Tools': return <Wrench className="w-4 h-4 text-amber-400" />;
      case 'Soft Skills': return <HeartHandshake className="w-4 h-4 text-rose-400" />;
      case 'Other Skills': return <Sparkles className="w-4 h-4 text-purple-400" />;
      default: return <FolderOpen className="w-4 h-4 text-indigo-400" />;
    }
  };

  const categoriesToDisplay = selectedCategory === 'All'
    ? ALL_CATEGORIES
    : ALL_CATEGORIES.filter(c => c === selectedCategory);

  const hasAnySkills = skills.length > 0;

  if (!hasAnySkills) {
    return (
      <div className="text-center p-12 bg-slate-900/60 border border-slate-800 rounded-2xl space-y-3">
        <FolderOpen className="w-12 h-12 text-slate-600 mx-auto" />
        <h4 className="text-lg font-bold text-slate-300">No matching skills found</h4>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Try clearing your search query, reducing the confidence filter slider, or adding a custom skill manually.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {categoriesToDisplay.map((catName) => {
        const catSkills = skills.filter(s => s.category === catName);
        if (catSkills.length === 0 && selectedCategory === 'All') return null;

        const theme = CATEGORY_THEMES[catName];
        const isCollapsed = !!collapsedCategories[catName];

        return (
          <div
            key={catName}
            className="p-5 bg-slate-900/70 backdrop-blur-xl border border-slate-800/90 rounded-2xl shadow-xl space-y-4 animate-fadeIn"
          >
            {/* Category Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl border ${theme.badgeBg} ${theme.badgeBorder}`}>
                  {getCategoryIcon(catName)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-100">
                      {catName}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-mono font-semibold border ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}>
                      {catSkills.length} {catSkills.length === 1 ? 'skill' : 'skills'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAddSkillToCategory(catName)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
                >
                  + Add to {catName.split(' ')[0]}
                </button>

                <button
                  type="button"
                  onClick={() => toggleCategoryCollapse(catName)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                  title={isCollapsed ? 'Expand category' : 'Collapse category'}
                >
                  {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Category Cards Grid */}
            {!isCollapsed && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 pt-1">
                {catSkills.map((skill) => (
                  <SkillCard
                    key={skill.id}
                    skill={skill}
                    onEdit={onEditSkill}
                    onDelete={onDeleteSkill}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
