# TalentSignal AI Skill Extraction

An isolated Module 1 for extracting structured technical and soft skills from a job description. The React UI calls `POST /api/skills/extract`; the Vite server middleware calls Groq without exposing the API key to the browser.

## Run locally

1. Create a `.env` file from `.env.example` and set a newly generated `GROQ_API_KEY`.
2. Run `npm install`.
3. Run `npm run dev` and open the printed local URL.

Never commit `.env` or put a Groq key in `VITE_*` variables. Credentials pasted into chat or source should be revoked and rotated.

## API

`POST /api/skills/extract`

```json
{"jobDescription":"We need a frontend engineer with React and TypeScript..."}
```

Successful responses contain the stable shape `{ success, skills: { technical, soft, categories, normalized } }`. Each skill includes `name`, `normalizedName`, `category`, `confidence`, and an optional `originalMention`. Inputs are limited to 12,000 characters. Empty, short, malformed, rate-limited, unavailable, and invalid AI responses return JSON errors with appropriate HTTP statuses.

## Architecture

- `src/modules/SkillExtraction/SkillExtractionModule.tsx`: reusable JD workspace and results view.
- `src/modules/SkillExtraction/services/skillExtractionApi.ts`: browser API client.
- `server/groqSkillExtractor.ts`: Groq prompt, JSON parsing, schema validation, category allowlist, and normalization/deduplication.
- `server/skillApiPlugin.ts`: server-only request boundary mounted by Vite.

The server does not persist job descriptions.
