export interface LearningResource {
  title: string
  url: string
  source: string
  source_type: 'youtube' | 'official' | 'community'
  skill: string
  fetched_at: string
}

export class ResourceSearchError extends Error {
  constructor(public code: 'resource-search-failed' | 'no-resources', message: string) {
    super(message)
    this.name = 'ResourceSearchError'
  }
}

export async function findLearningResources(skills: string[], apiKey: string): Promise<LearningResource[]> {
  const uniqueSkills = [...new Set(skills.map(skill => skill.trim()).filter(Boolean))].slice(0, 8)
  if (!uniqueSkills.length) return []
  const fetchedAt = new Date().toISOString()
  const resources: LearningResource[] = []

  for (const skill of uniqueSkills) {
    const query = `"${skill}" tutorial course documentation`
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-API-KEY': apiKey },
      body: JSON.stringify({ q: query, num: 5 }),
    })
    const text = await response.text()
    if (!response.ok) throw new ResourceSearchError('resource-search-failed', `Resource search failed with ${response.status}`)
    let payload: { organic?: Array<{ title?: string; link?: string; source?: string }> }
    try {
      payload = JSON.parse(text)
    } catch {
      throw new ResourceSearchError('resource-search-failed', 'Resource provider returned invalid JSON')
    }
    for (const item of payload.organic ?? []) {
      if (!item.title || !item.link) continue
      let hostname = ''
      try { hostname = new URL(item.link).hostname.replace(/^www\./, '') } catch { continue }
      const sourceType = hostname === 'youtube.com' || hostname === 'youtu.be' ? 'youtube' : hostname.includes('github.com') || hostname.includes('stackoverflow.com') ? 'community' : 'official'
      resources.push({ title: item.title, url: item.link, source: item.source || hostname, source_type: sourceType, skill, fetched_at: fetchedAt })
    }
  }

  const unique = [...new Map(resources.map(resource => [resource.url, resource])).values()]
  if (!unique.length) throw new ResourceSearchError('no-resources', 'No learning resources were found for the detected gaps')
  return unique
}
