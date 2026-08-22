export const TECHNICAL_CATEGORIES = ['Programming Languages', 'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'AI/ML', 'Data Science', 'Tools & Frameworks', 'Security', 'Other'] as const;
export type TechnicalCategory = (typeof TECHNICAL_CATEGORIES)[number];
export interface ExtractedJDSkill { name: string; normalizedName: string; category: TechnicalCategory | 'Soft Skill'; confidence: number; originalMention?: string; }
export interface SkillCategoryGroup { category: TechnicalCategory | 'Soft Skill'; count: number; skills: string[]; }
export interface SkillExtractionResult { technical: ExtractedJDSkill[]; soft: ExtractedJDSkill[]; categories: SkillCategoryGroup[]; normalized: string[]; }
export interface SkillExtractionResponse { success: boolean; skills?: SkillExtractionResult; error?: string; }
