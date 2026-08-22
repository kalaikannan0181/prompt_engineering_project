import type { CareerGapResponse } from '../types/careerGap.types';

export async function analyzeCareerSkillGap(currentSkills: string[], targetRole: string): Promise<CareerGapResponse> {
  const response = await fetch('/api/skills/gap-analysis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentSkills, targetRole }) });
  const payload = await response.json().catch(() => null) as CareerGapResponse | null;
  if (!response.ok || !payload?.success || !payload.analysis) throw new Error(payload?.error || 'The career analysis service is unavailable.');
  return payload;
}