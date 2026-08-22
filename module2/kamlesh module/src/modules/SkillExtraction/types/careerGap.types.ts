export type SkillPriority = 'High' | 'Medium' | 'Low';
export type RequirementType = 'Required' | 'Preferred';

export interface CareerSkill {
  name: string;
  normalizedName: string;
  category: string;
  priority?: SkillPriority;
  requirementType?: RequirementType;
}

export interface SkillGap {
  name: string;
  normalizedName: string;
  category: string;
  priority: SkillPriority;
  reason?: string;
}

export interface CompanyRequirement {
  company: string;
  role: string;
  requiredSkills: string[];
  preferredSkills: string[];
  experienceRequirements: string[];
  toolsAndTechnologies: string[];
  softSkills: string[];
}

export interface CompanyMatchScore {
  company: string;
  role: string;
  matchPercentage: number;
  matchingSkills: string[];
  missingSkills: string[];
  requiredSkills: string[];
  preferredSkills: string[];
}

export interface CareerGapResult {
  targetRole: string;
  currentSkills: CareerSkill[];
  requiredSkills: CareerSkill[];
  softSkills: CareerSkill[];
  skillGaps: SkillGap[];
  recommendations: SkillGap[];
  companyRequirements: CompanyRequirement[];
  matchScores: CompanyMatchScore[];
}

export interface CareerGapResponse { success: boolean; analysis?: CareerGapResult; error?: string; }