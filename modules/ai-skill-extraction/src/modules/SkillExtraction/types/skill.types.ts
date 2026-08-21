export type SkillCategory =
  | 'Programming Languages'
  | 'Frameworks & Libraries'
  | 'Databases'
  | 'Cloud/DevOps'
  | 'Tools'
  | 'Soft Skills'
  | 'Other Skills';

export interface ExtractedSkill {
  id: string;
  name: string;
  category: SkillCategory;
  confidence: number; // 0 to 100
  occurrences: number;
  contextSnippet?: string; // Snippet from resume where found
  isCustom?: boolean; // If added manually by user
  level?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
}

export interface SkillSummaryMetrics {
  totalSkills: number;
  categoryCounts: Record<SkillCategory, number>;
  technicalCount: number;
  softCount: number;
  averageConfidence: number;
  topCategory: SkillCategory;
}

export interface ParseResult {
  fileName: string;
  fileSize: number;
  fileType: string;
  extractedText: string;
  skills: ExtractedSkill[];
  summary: SkillSummaryMetrics;
  extractedAt: string;
  candidateName?: string;
  candidateRole?: string;
}

export type ExtractionStatus = 'idle' | 'parsing' | 'extracting' | 'categorizing' | 'success' | 'error';

export interface ExtractionProgressStep {
  label: string;
  sublabel: string;
  percent: number;
}
