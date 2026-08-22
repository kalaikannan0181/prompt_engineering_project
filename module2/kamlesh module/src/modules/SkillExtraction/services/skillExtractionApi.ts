import type { SkillExtractionResponse } from '../types/jd.types';

export async function extractSkillsFromJobDescription(jobDescription: string): Promise<SkillExtractionResponse> {
  const response = await fetch('/api/skills/extract', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobDescription }) });
  const payload = await response.json().catch(() => null) as SkillExtractionResponse | null;
  if (!response.ok || !payload?.success || !payload.skills) throw new Error(payload?.error || 'The skill extraction service is unavailable.');
  return payload;
}
