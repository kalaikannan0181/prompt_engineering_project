import type { LiveSource } from '../types.ts'

const SERPER_URL = 'https://google.serper.dev/search'

export async function searchWithSerper(query: string, apiKey: string): Promise<LiveSource[] | null> {
  if (!apiKey) return null

  const response = await fetch(SERPER_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-KEY': apiKey,
    },
    body: JSON.stringify({
      q: query,
      num: 5,
      gl: 'in',
      hl: 'en',
    }),
  })

  if (!response.ok) {
    throw new Error(`Serper search failed with status ${response.status}`)
  }

  const payload = (await response.json()) as {
    organic?: Array<{
      title?: string
      link?: string
      snippet?: string
      date?: string
      source?: string
    }>
  }

  const results = (payload.organic ?? [])
    .map(item => {
      const url = item.link || ''
      const domain = url ? new URL(url).hostname.replace(/^www\./, '') : ''
      return {
        title: item.title || 'Search result',
        url,
        domain,
        snippet: item.snippet || 'No summary available.',
        published: item.date || null,
      }
    })
    .filter(item => item.url)

  return results.length ? results : null
}
