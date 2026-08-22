import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

import siteConfiguration from './.figma/make/site.json' with { type: 'json' }
import { researchJobs, ResearchError } from './src/module1/research.ts'
import { extractRequirements, ExtractionError, type Module2Request } from './src/module2/extraction.ts'
import { findLearningResources, ResourceSearchError } from './src/module4/resources.ts'
import { analyzeResume, ResumeAnalysisError } from './src/module3/resume-analysis.ts'
import { getInterviewQuestion, evaluateAnswer, InterviewBotError } from './src/module3/interview-bot.ts'
import { generateAIResponse, AIServiceError, type AIChatRequest } from './src/module-ai/skillgap-ai.ts'
import { handleAiChat } from './src/backend/services/aiOrchestrator.ts'

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  console.log('[SkillGap Module 1] SERPER_API_KEY configured:', Boolean(env.SERPER_API_KEY))
  console.log('[SkillGap Module 2] GROQ_API_KEY configured:', Boolean(env.GROQ_API_KEY))
  console.log('[SkillGap Module 1] GEMINI_API_KEY configured:', Boolean(env.GEMINI_API_KEY))
  // .figma/make/deploy-preview passes `--mode development` for cached-preview builds.
  const emitSourcemaps = mode === 'development'

  return {
    base: process.env.FIGMA_PUBLIC_URL ? `${process.env.FIGMA_PUBLIC_URL}/` : '/',
    build: {
      sourcemap: emitSourcemaps ? 'inline' : false,
      minify: !emitSourcemaps,
    },
    plugins: [
      react(),
      tailwindcss(),
      module1Api(env.SERPER_API_KEY, env.GROQ_API_KEY, env.GROQ_MODEL, env.GEMINI_API_KEY, env.GEMINI_MODEL),
      module2Api(env.GROQ_API_KEY, env.GROQ_MODEL),
      module4ResourcesApi(env.SERPER_API_KEY),
      module3ResumeApi(env.GROQ_API_KEY, env.GROQ_MODEL),
      module3InterviewApi(env.GROQ_API_KEY, env.GROQ_MODEL),
      skillgapAIApi(env.GROQ_API_KEY, env.GROQ_MODEL, env.SERPER_API_KEY),
      figmaSiteConfiguration(siteConfiguration),
      figmaErrorOverlayReplay(),
      figmaReactRefreshBoundaryFallback(),
      figmaMakeKitPlugin({ storiesGlob: '/src/**/*.stories.{ts,tsx,js,jsx}' }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
      strictPort: true,
      watch: { ignored: ['**/.figma/**'] },
    },
    preview: {
      host: '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
    },
  }
})

type FigmaSiteConfiguration = {
  title?: string
  description?: string
  language?: string
  robots?: {
    index?: boolean
  }
  icons?: {
    icon?: string
  }
  openGraph?: {
    image?: string
  }
  analytics?: {
    googleAnalyticsId?: string
  }
  customScripts?: {
    headStart?: string
    headEnd?: string
    bodyStart?: string
    bodyEnd?: string
  }
  accessibility?: {
    addBypassLinks?: boolean
  }
}

function module1Api(apiKey: string | undefined, groqApiKey: string | undefined, model: string | undefined, geminiApiKey: string | undefined, geminiModel: string | undefined): Plugin {
  return {
    name: 'skillgap-module1-api',
    configureServer(server) {
      server.middlewares.use('/api/module1/health', (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        const serper = apiKey ? 'connected' : 'error'
        const groq = groqApiKey ? 'connected' : geminiApiKey ? 'fallback' : 'error'
        res.statusCode = serper === 'connected' && groq !== 'error' ? 200 : 503
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ serper, groq, module1: res.statusCode === 200 ? 'ready' : 'degraded' }))
      })
      server.middlewares.use('/api/module1/research', async (req, res) => {
        console.log('[SkillGap Module 1] Request:', req.method, req.url)
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        if (!apiKey || (!groqApiKey && !geminiApiKey)) {
          console.error('SERPER_API_KEY and at least one AI provider key are required for Module 1.')
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 'missing-api-key', error: 'Live job research is not configured on the server.' }))
          return
        }

        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { analysis_id?: string; targetJob?: string; target_job_role?: string; job_role?: string; targetCompany?: string; company?: string; experience?: string; target_experience?: string; location?: string; target_location?: string; jobType?: string; target_job_type?: string; careerDomain?: string; career_domain?: string }
          const targetJob = (body.targetJob || body.target_job_role || body.job_role)?.trim()
          const targetCompany = (body.targetCompany || body.company)?.trim() ?? ''
          console.log('[SkillGap Module 1] Target Job:', targetJob || '(missing)')
          console.log('[SkillGap Module 1] Target Company:', targetCompany || '(general market)')
          if (!targetJob) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'Please enter your target job.' }))
            return
          }

          const result = await researchJobs({ analysis_id: body.analysis_id, targetJob, targetCompany, experience: body.experience || body.target_experience, location: body.location || body.target_location, jobType: body.jobType || body.target_job_type, careerDomain: body.careerDomain || body.career_domain }, apiKey, groqApiKey, model, geminiApiKey, geminiModel)
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(result))
        } catch (error) {
          console.error('[SkillGap Module 1] Research failed:', error instanceof Error ? error.message : error)
          const code = error instanceof ResearchError ? error.code : 'research-failed'
          const message = error instanceof Error ? error.message : 'Live job research is currently unavailable.'
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code, error: message }))
        }
      })
    },
  }
}

function module2Api(apiKey: string | undefined, model: string | undefined): Plugin {
  return {
    name: 'skillgap-module2-api',
    configureServer(server) {
      server.middlewares.use('/api/module2/extract-skills', async (req, res) => {
        console.log('[SkillGap Module 2] Request:', req.method, req.url)
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        if (!apiKey) {
          console.error('[SkillGap Module 2] GROQ_API_KEY is missing')
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 'missing-api-key', error: 'AI requirement analysis is not configured on the server.' }))
          return
        }
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as Module2Request
          const hasValidResearch = Boolean(body.target_job?.trim()) && Array.isArray(body.jobs) && body.jobs.length > 0 && body.jobs.every(job => Boolean(job.title && job.source_url))
          console.log('[SkillGap Module 2] Target job:', body.target_job || '(missing)')
          console.log('[SkillGap Module 2] Target company:', body.target_company || '(general market)')
          console.log('[SkillGap Module 2] Jobs received:', Array.isArray(body.jobs) ? body.jobs.length : 0)
          console.log('[SkillGap Module 2] Research data valid:', hasValidResearch)
          console.log('[SkillGap Module 2] GROQ_API_KEY configured:', Boolean(apiKey))
          if (!hasValidResearch) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'A valid Module 1 research dataset is required.' }))
            return
          }
          console.log('[SkillGap Module 2] Calling Groq...')
          const result = await extractRequirements(body, apiKey, model)
          console.log('[SkillGap Module 2] Validation result: extracted', result.jobs.filter(job => job.status === 'extracted').length, 'of', result.jobs.length)
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(result))
        } catch (error) {
          console.error('[SkillGap Module 2] Extraction failed:', error instanceof Error ? error.message : error)
          const code = error instanceof ExtractionError ? error.code : 'extraction-failed'
          const message = error instanceof Error ? error.message : 'AI requirement analysis is currently unavailable.'
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code, error: message }))
        }
      })
    },
  }
}

function module4ResourcesApi(apiKey: string | undefined): Plugin {
  return {
    name: 'skillgap-module4-resources-api',
    configureServer(server) {
      server.middlewares.use('/api/module4/resources', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        if (!apiKey) {
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 'missing-api-key', error: 'Learning resource search is not configured on the server.' }))
          return
        }
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { skills?: string[] }
          const resources = await findLearningResources(Array.isArray(body.skills) ? body.skills : [], apiKey)
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ success: true, resources, fetched_at: new Date().toISOString() }))
        } catch (error) {
          const code = error instanceof ResourceSearchError ? error.code : 'resource-search-failed'
          const message = error instanceof Error ? error.message : 'Learning resources are currently unavailable.'
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code, error: message }))
        }
      })
    },
  }
}

function module3ResumeApi(apiKey: string | undefined, model: string | undefined): Plugin {
  return {
    name: 'skillgap-module3-resume-api',
    configureServer(server) {
      server.middlewares.use('/api/module3/analyze-resume', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        if (!apiKey) {
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 'missing-api-key', error: 'Resume analysis is not configured on the server.' }))
          return
        }
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as Parameters<typeof analyzeResume>[0]
          if (!body.file_name || !body.base64 || !body.target_job) {
            res.statusCode = 400
            res.end(JSON.stringify({ code: 'invalid-resume-request', error: 'A resume file, target role, and profile are required.' }))
            return
          }
          const result = await analyzeResume(body, apiKey, model)
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(result))
        } catch (error) {
          const code = error instanceof ResumeAnalysisError ? error.code : 'resume-provider-failed'
          const message = error instanceof Error ? error.message : 'Resume analysis is currently unavailable.'
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code, error: message }))
        }
      })
    },
  }
}

/** Applies /.figma/make/site.json to the generated document shell. */
function skillgapAIApi(apiKey: string | undefined, model: string | undefined, serperApiKey: string | undefined): Plugin {
  return {
    name: 'skillgap-ai-api',
    configureServer(server) {
      const handleChatRequest = async (req: any, res: any, route: string) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        if (!apiKey) {
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 'missing-api-key', error: 'SkillGap AI is not configured on the server.' }))
          return
        }

        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as {
            conversation_id?: string
            conversationId?: string
            message?: string
            query?: string
            context?: AIChatRequest['context']
            history?: Array<{ role: string; content: string }>
            messageHistory?: Array<{ role: string; content: string }>
          }

          const conversationId = body.conversation_id || body.conversationId || `conversation-${Date.now()}`
          const message = (body.message ?? body.query ?? '').trim()
          const context = body.context ?? {
            profile: { name: '', education: '', specialization: '', experience: '', skills: [], targetJob: '', targetCompany: '' },
            analysis: { research: null, extraction: null, gap: null, roadmap: null, resume: null, progress: null },
          }

          if (!message) {
            res.statusCode = 400
            res.end(JSON.stringify({ code: 'invalid-ai-request', error: 'A message is required.' }))
            return
          }

          const response = await handleAiChat(
            {
              conversation_id: conversationId,
              message,
              profile: context.profile,
              analysis: context.analysis,
            },
            {
              groqApiKey: apiKey,
              groqModel: model,
              serperApiKey: serperApiKey || process.env.SERPER_API_KEY,
              maxHistory: 12,
            },
          )

          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({
            conversation_id: response.conversation_id,
            message: response.message,
            live: response.live,
            sources: response.sources,
            context_used: response.context_used,
            timestamp: new Date().toISOString(),
          }))
        } catch (error) {
          const code = error instanceof Error && 'code' in error ? String((error as any).code) : 'ai-provider-failed'
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code, error: 'SkillGap AI is temporarily unavailable. Please try again.' }))
        }
      }

      server.middlewares.use('/api/ai/chat', async (req, res) => {
        await handleChatRequest(req, res, '/api/ai/chat')
      })

      server.middlewares.use('/api/skillgap-ai/chat', async (req, res) => {
        await handleChatRequest(req, res, '/api/skillgap-ai/chat')
      })
    },
  }
}

function module3InterviewApi(apiKey: string | undefined, model: string | undefined): Plugin {
  return {
    name: 'skillgap-module3-interview-api',
    configureServer(server) {
      server.middlewares.use('/api/module3/interview', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        if (!apiKey) {
          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code: 'missing-api-key', error: 'Interview bot is not configured.' }))
          return
        }
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { type: 'question' | 'evaluate'; session?: any; userAnswer?: string }
          if (!body.type || !body.session) {
            res.statusCode = 400
            res.end(JSON.stringify({ code: 'invalid-interview-request', error: 'Session and request type required.' }))
            return
          }
          if (body.type === 'question') {
            const question = await getInterviewQuestion(body.session, apiKey, model)
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ question }))
          } else if (body.type === 'evaluate') {
            const result = await evaluateAnswer(body.userAnswer || '', body.session, apiKey, model)
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(result))
          }
        } catch (error) {
          const code = error instanceof InterviewBotError ? error.code : 'interview-provider-failed'
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ code, error: 'Interview bot is currently unavailable.' }))
        }
      })
    },
  }
}

/** Applies /.figma/make/site.json to the generated document shell. */
function figmaSiteConfiguration(config: FigmaSiteConfiguration): Plugin {
  function sanitizeHtmlValue(value: string | undefined): string {
    return value?.replace(/[^a-zA-Z0-9_-]/g, '') || ''
  }
  function escapeHtmlText(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
  function replaceHtmlCommentSlot(html: string, slotName: string, content: string): string {
    return html.replace(`<!-- ${slotName} -->`, content)
  }

  const title = config.title ?? "Figma Make App"
  const description = config.description ?? ''
  const favicon = config.icons?.icon ?? ''
  const socialImage = config.openGraph?.image ?? ''
  const language = sanitizeHtmlValue(config.language) || 'en'
  const googleAnalyticsId = sanitizeHtmlValue(config.analytics?.googleAnalyticsId)
  const headStart = config.customScripts?.headStart ?? ''
  const headEnd = config.customScripts?.headEnd ?? ''
  const bodyStart = config.customScripts?.bodyStart ?? ''
  const bodyEnd = config.customScripts?.bodyEnd ?? ''
  const robotsTxt = config.robots?.index === false ? 'User-agent: *\nDisallow: /\n' : ''

  return {
    name: 'figma-site-configuration',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!robotsTxt || req.url?.split('?')[0] !== '/robots.txt') return next()

        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(robotsTxt)
      })
    },
    generateBundle() {
      if (!robotsTxt) return

      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: robotsTxt,
      })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let result = html
        result = replaceHtmlCommentSlot(result, 'figma:lang', language)
        result = replaceHtmlCommentSlot(result, 'figma:title', escapeHtmlText(title))
        result = replaceHtmlCommentSlot(result, 'figma:head-start', headStart)
        result = replaceHtmlCommentSlot(result, 'figma:head-end', headEnd)
        result = replaceHtmlCommentSlot(result, 'figma:body-start', bodyStart)
        result = replaceHtmlCommentSlot(result, 'figma:body-end', bodyEnd)

        const tags: HtmlTagDescriptor[] = []
        if (description) {
          tags.push({ tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' })
        }
        if (config.robots?.index === false) {
          tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' })
        }
        if (favicon) {
          tags.push({ tag: 'link', attrs: { rel: 'icon', href: favicon }, injectTo: 'head' })
        }
        if (title) {
          tags.push({ tag: 'meta', attrs: { property: 'og:title', content: title }, injectTo: 'head' })
        }
        if (description) {
          tags.push({ tag: 'meta', attrs: { property: 'og:description', content: description }, injectTo: 'head' })
        }
        if (socialImage) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:image', content: socialImage }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: socialImage }, injectTo: 'head' },
          )
        }

        if (googleAnalyticsId) {
          tags.push(
            {
              tag: 'script',
              attrs: {
                async: true,
                src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
              },
              injectTo: 'head',
            },
            {
              tag: 'script',
              children: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(googleAnalyticsId)});
`,
              injectTo: 'head',
            },
          )
        }

        if (config.accessibility?.addBypassLinks) {
          tags.push(
            {
              tag: 'style',
              children: `
  .figma-bypass-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 2147483647;
    transform: translateY(-150%);
    border-radius: 6px;
    background: #111827;
    color: #fff;
    padding: 8px 12px;
    font: 600 14px/1.2 system-ui, sans-serif;
    text-decoration: none;
  }
  .figma-bypass-link:focus {
    transform: translateY(0);
  }
`,
              injectTo: 'head',
            },
            {
              tag: 'a',
              attrs: { class: 'figma-bypass-link', href: '#root' },
              children: 'Skip to content',
              injectTo: 'body-prepend',
            },
          )
        }

        return {
          html: result,
          tags,
        }
      },
    },
  }
}

/**
 * Replay the most recent build error to clients that connect after
 * it was first broadcast. Vite buffers an error payload only while
 * no clients are connected and clears the buffer on the first
 * reconnect (see `bufferedMessage` in `createWebSocketServer`), so
 * if the preview iframe reloads after Vite already delivered an
 * error to a live socket, the new socket misses the payload and
 * the overlay stays hidden even though the build is still broken.
 * We intercept `ws.send` to remember the latest error and replay
 * it on every new connection; the cache clears on a successful
 * `update` or `full-reload` so a stale overlay can't survive a
 * fixed build.
 */
function figmaErrorOverlayReplay(): Plugin {
  return {
    name: 'figma-error-overlay-replay',
    apply: 'serve',
    configureServer(server) {
      let lastError: object | null = null

      const origSend = server.ws.send.bind(server.ws) as (...args: any[]) => void
      server.ws.send = ((...args: any[]) => {
        const payload = args[0]
        if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
          const type = (payload as { type?: string }).type
          if (type === 'error') {
            lastError = payload as object
          } else if (type === 'update' || type === 'full-reload') {
            lastError = null
          }
        }
        return origSend(...args)
      }) as typeof server.ws.send

      server.ws.on('connection', (socket) => {
        if (lastError !== null) {
          socket.send(JSON.stringify(lastError))
        }
      })
    },
  }
}

/**
 * Reload when a module that previously defined a React Refresh boundary stops
 * defining one. This happens when an agent moves a component into a new file
 * and replaces the old module with a re-export:
 *
 *   export { default } from './app/App'
 *
 * Vite otherwise accepts the update using the previous module's HMR boundary,
 * but the re-export-only transform no longer registers a replacement for the
 * mounted component family. React reports a successful refresh while leaving
 * the old tree mounted until the page is reloaded.
 */
function figmaReactRefreshBoundaryFallback(): Plugin {
  const hadRefreshBoundary = new Map<string, boolean>()
  let sendFullReload: (() => void) | null = null

  return {
    name: 'figma-react-refresh-boundary-fallback',
    apply: 'serve',
    enforce: 'post',
    configureServer(server) {
      sendFullReload = () => server.ws.send({ type: 'full-reload', path: '*' })
    },
    transform(code, id) {
      if (!/\.[jt]sx?(?:\?|$)/.test(id) || id.includes('/node_modules/')) return null

      const moduleId = id.split('?')[0] ?? id
      const hasRefreshBoundary = code.includes('registerExportsForReactRefresh')
      const previousHadRefreshBoundary = hadRefreshBoundary.get(moduleId)
      hadRefreshBoundary.set(moduleId, hasRefreshBoundary)

      if (previousHadRefreshBoundary && !hasRefreshBoundary) {
        queueMicrotask(() => sendFullReload?.())
      }

      return null
    },
  }
}

/**
 * Serves a blank render-target page at /.figma/make/kit.html that
 * the Figma preview script drives directly. The page exposes a
 * registry of every file matching `storiesGlob` on
 * window.__FIGMA__.stories so the design surface can dynamically
 * import + mount each entry into its own grid view.
 *
 * Dev-only: `apply: 'serve'` gates the plugin to `vite dev`. Prod
 * builds (`vite build`) skip it entirely so the route doesn't leak
 * into shipped bundles.
 */
function figmaMakeKitPlugin(options: { storiesGlob: string | string[] }): Plugin {
  const storiesGlob = Array.isArray(options.storiesGlob) ? options.storiesGlob : [options.storiesGlob]
  const ROUTE = '/.figma/make/kit.html'
  const VIRTUAL_ID = 'virtual:figma-stories'
  const RESOLVED_ID = '\0' + VIRTUAL_ID
  const STORIES_MODULE = `export const stories = import.meta.glob(${JSON.stringify(storiesGlob)})`
  const HTML_BOOTSTRAP = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<div id="figma-make-kit-root"></div>
<script type="module">
  import { stories } from 'virtual:figma-stories'
  window.__FIGMA__ = Object.assign(window.__FIGMA__ ?? {}, { stories })
  window.dispatchEvent(new CustomEvent('figma.ready'))
</script>
</body>
</html>`

  return {
    name: 'figma-make-kit',
    apply: 'serve',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      return STORIES_MODULE
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || ''
        if (url.split('?')[0] !== ROUTE) return next()

        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(url, HTML_BOOTSTRAP))
        } catch (err) {
          next(err as Error)
        }
      })
    },
  }
}
