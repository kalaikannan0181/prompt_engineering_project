import { ExtractedSkill, ParseResult, SkillCategory } from '../types/skill.types';
import { ALL_CATEGORIES } from './colorThemes';

/**
 * Downloads a file to the user's browser
 */
function downloadFile(content: string, fileName: string, contentType: string) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Exports extracted skills to formatted JSON
 */
export function exportToJSON(data: ParseResult): void {
  const exportPayload = {
    metadata: {
      generatedBy: 'AI Skill Extraction Module',
      exportedAt: new Date().toISOString(),
      sourceFileName: data.fileName,
      candidateName: data.candidateName || 'Not specified',
      candidateRole: data.candidateRole || 'Not specified',
    },
    summary: data.summary,
    categorizedSkills: ALL_CATEGORIES.reduce((acc, cat) => {
      const skillsInCat = data.skills.filter(s => s.category === cat);
      if (skillsInCat.length > 0) {
        acc[cat] = skillsInCat.map(s => ({
          name: s.name,
          confidence: `${s.confidence}%`,
          level: s.level,
          occurrences: s.occurrences,
          isCustom: !!s.isCustom,
          contextSnippet: s.contextSnippet,
        }));
      }
      return acc;
    }, {} as Record<string, any[]>),
    allSkills: data.skills.map(s => ({
      id: s.id,
      name: s.name,
      category: s.category,
      confidence: s.confidence,
      level: s.level,
      occurrences: s.occurrences,
    })),
  };

  const jsonStr = JSON.stringify(exportPayload, null, 2);
  const baseName = data.fileName.replace(/\.[^/.]+$/, '') || 'skills_extracted';
  downloadFile(jsonStr, `${baseName}_skills.json`, 'application/json');
}

/**
 * Exports extracted skills to a CSV table
 */
export function exportToCSV(data: ParseResult): void {
  const headers = ['Category', 'Skill Name', 'Confidence (%)', 'Proficiency Level', 'Occurrences', 'Source Context'];

  const rows = data.skills.map(s => [
    `"${s.category.replace(/"/g, '""')}"`,
    `"${s.name.replace(/"/g, '""')}"`,
    s.confidence,
    `"${s.level || 'Intermediate'}"`,
    s.occurrences,
    `"${(s.contextSnippet || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const baseName = data.fileName.replace(/\.[^/.]+$/, '') || 'skills_extracted';
  downloadFile(csvContent, `${baseName}_skills.csv`, 'text/csv;charset=utf-8;');
}

/**
 * Formats skills as markdown / plain text suitable for CV or LinkedIn
 */
export function formatSkillsAsText(data: ParseResult): string {
  const lines: string[] = [];

  lines.push(`=======================================================`);
  lines.push(`AI EXTRACTED SKILL PROFILE`);
  if (data.candidateName) lines.push(`Candidate: ${data.candidateName}`);
  if (data.candidateRole) lines.push(`Target Role: ${data.candidateRole}`);
  lines.push(`Source File: ${data.fileName}`);
  lines.push(`Total Skills Identified: ${data.summary.totalSkills} (Technical: ${data.summary.technicalCount}, Soft: ${data.summary.softCount})`);
  lines.push(`Average AI Confidence: ${data.summary.averageConfidence}%`);
  lines.push(`=======================================================\n`);

  ALL_CATEGORIES.forEach(cat => {
    const catSkills = data.skills.filter(s => s.category === cat);
    if (catSkills.length > 0) {
      lines.push(`## ${cat.toUpperCase()} (${catSkills.length})`);
      catSkills.forEach(s => {
        lines.push(` • ${s.name} [Confidence: ${s.confidence}% | ${s.level || 'Intermediate'}]`);
      });
      lines.push('');
    }
  });

  return lines.join('\n');
}

/**
 * Exports formatted text file
 */
export function exportToTextFile(data: ParseResult): void {
  const textContent = formatSkillsAsText(data);
  const baseName = data.fileName.replace(/\.[^/.]+$/, '') || 'skills_extracted';
  downloadFile(textContent, `${baseName}_skill_profile.txt`, 'text/plain;charset=utf-8;');
}

/**
 * Copies formatted text to clipboard
 */
export async function copyFormattedTextToClipboard(data: ParseResult): Promise<boolean> {
  try {
    const text = formatSkillsAsText(data);
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy to clipboard', err);
    return false;
  }
}
