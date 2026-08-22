export function buildExtractionPrompt(job: { job_id: string; title: string; description: string | null; requirements: string[]; qualifications: string[]; experience: string[] }): string {
  return `You are a strict job-requirement extraction engine.

Analyze ONLY the supplied researched job data. Do not use outside knowledge. Do not infer requirements from the job title. Extract a requirement only when the supplied text explicitly supports it.

Return JSON only in this shape:
{
  "job_id": "${job.job_id}",
  "status": "extracted",
  "skills": [
    {
      "name": "Python",
      "normalized_name": "Python",
      "category": "Programming Language",
      "importance": "required",
      "confidence": 0.95,
      "evidence": "exact text from supplied data"
    }
  ],
  "soft_skills": [],
  "education": [],
  "experience": [],
  "certifications": [],
  "responsibilities": []
}

Allowed categories: Programming Language, Framework, Library, Database, API / Architecture, Cloud, DevOps, Testing, Tool, Technical Concept, Soft Skill, Education, Experience, Certification, Responsibility.
Allowed importance values: required, preferred, nice_to_have, unknown.
Every extracted item must include evidence copied exactly or nearly exactly from the supplied data. Do not add technologies, skills, education, experience, certifications, or responsibilities that are absent.
confidence must be a number from 0 to 1 and reflect how directly the supplied text supports the item.

SUPPLIED JOB DATA
job_id: ${job.job_id}
title: ${job.title}
description: ${job.description ?? ''}
requirements: ${JSON.stringify(job.requirements)}
qualifications: ${JSON.stringify(job.qualifications)}
experience: ${JSON.stringify(job.experience)}`
}
