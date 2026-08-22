import type { ExtractedJDSkill, SkillCategoryGroup, SkillExtractionResult, TechnicalCategory } from '../src/modules/SkillExtraction/types/jd.types';

const MAX_CHARACTERS = 12000;
const CATEGORIES = new Set<string>(['Programming Languages', 'Frontend', 'Backend', 'Database', 'Cloud', 'DevOps', 'AI/ML', 'Data Science', 'Tools & Frameworks', 'Security', 'Other']);
const SYSTEM_PROMPT = `You extract skills from job descriptions for a recruitment intelligence product. Return JSON only, with no markdown or commentary.
Rules:
- Extract only skills explicitly mentioned or strongly implied by the job description. Never invent skills.
- Separate technicalSkills and softSkills.
- Use exactly one of these technical categories: Programming Languages, Frontend, Backend, Database, Cloud, DevOps, AI/ML, Data Science, Tools & Frameworks, Security, Other.
- Use category Soft Skill for soft skills.
- Deduplicate skills and normalize safe, obvious variants: React JS/React.js/ReactJS -> React; Node JS/Node.js -> Node.js; ML -> Machine Learning. Do not merge unrelated skills.
- Preserve the source wording in name and originalMention when useful. normalizedName is the canonical display name.
- confidence must be a number from 0 to 1.
Required shape: {"technicalSkills":[{"name":"React.js","normalizedName":"React","category":"Frontend","confidence":0.96,"originalMention":"ReactJS"}],"softSkills":[{"name":"Communication","normalizedName":"Communication","category":"Soft Skill","confidence":0.91,"originalMention":"communication"}]}`;

function parseModelJson(text: string): unknown {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { return JSON.parse(cleaned); } catch { const start = cleaned.indexOf('{'); const end = cleaned.lastIndexOf('}'); if (start < 0 || end <= start) throw new Error('The AI returned malformed JSON.'); return JSON.parse(cleaned.slice(start, end + 1)); }
}

function cleanSkill(value: unknown, soft: boolean): ExtractedJDSkill | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  if (typeof item.name !== 'string' || typeof item.normalizedName !== 'string' || typeof item.confidence !== 'number') return null;
  const category = soft ? 'Soft Skill' : item.category;
  if (typeof category !== 'string' || (!soft && !CATEGORIES.has(category))) return null;
  return { name: item.name.trim().slice(0, 100), normalizedName: item.normalizedName.trim().slice(0, 100), category: category as TechnicalCategory | 'Soft Skill', confidence: Math.max(0, Math.min(1, item.confidence)), originalMention: typeof item.originalMention === 'string' ? item.originalMention.trim().slice(0, 100) : undefined };
}

function makeResult(payload: unknown): SkillExtractionResult {
  if (!payload || typeof payload !== 'object') throw new Error('The AI response had an invalid shape.');
  const value = payload as Record<string, unknown>;
  if (!Array.isArray(value.technicalSkills) || !Array.isArray(value.softSkills)) throw new Error('The AI response is missing skill lists.');
  const dedupe = (items: unknown[], soft: boolean) => Array.from(new Map(items.map((item) => cleanSkill(item, soft)).filter((item): item is ExtractedJDSkill => Boolean(item)).map((item) => [item.normalizedName.toLowerCase(), item])).values());
  const technical = dedupe(value.technicalSkills, false); const soft = dedupe(value.softSkills, true); const all = [...technical, ...soft];
  const groupMap = new Map<string, string[]>(); for (const skill of all) groupMap.set(skill.category, [...(groupMap.get(skill.category) || []), skill.normalizedName]);
  const categories: SkillCategoryGroup[] = Array.from(groupMap, ([category, skills]) => ({ category: category as TechnicalCategory | 'Soft Skill', count: skills.length, skills }));
  return { technical, soft, categories, normalized: Array.from(new Set(all.map((skill) => skill.normalizedName))) };
}

export async function extractWithGroq(jobDescription: string): Promise<SkillExtractionResult> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not configured on the server. Add it to your local environment.');
  if (jobDescription.length > MAX_CHARACTERS) throw new Error(`Job description must be ${MAX_CHARACTERS.toLocaleString()} characters or fewer.`);
  let response: Response;
  try { response = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai/gpt-oss-120b', temperature: 0, max_tokens: 3000, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: jobDescription }] }) }); } catch { throw new Error('Could not reach Groq. Check the server network connection.'); }
  if (response.status === 429) throw new Error('Groq rate limit reached. Please wait a moment and try again.');
  if (!response.ok) throw new Error(`Groq returned an error (${response.status}). Please try again.`);
  const body = await response.json().catch(() => null) as { choices?: Array<{ message?: { content?: string } }> } | null;
  const content = body?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Groq returned an empty response.');
  return makeResult(parseModelJson(content));
}