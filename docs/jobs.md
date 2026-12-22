# Jobs Feature Documentation

## Overview

The "Jobs" feature allows logged-in users to discover related job postings that match their uploaded resume, and for each job, tailor their resume or open the original posting.

### Architecture

- **On-demand fetching**: Jobs are fetched only when the user clicks "Pull related jobs" — no background cron or scheduled fetching.
- **Cache-first**: API responses are cached in MongoDB (`job_cache` collection) with a TTL index (configurable via `JOBS_CACHE_TTL_HOURS`, default 12 hours). Two users with similar profiles share one API call.
- **Daily limits**: Per-user max 10 pulls/refreshes per day, stored in MongoDB (`user_job_results` collection). Returns 429 with a clear message if exceeded.
- **Never expose API keys**: All API calls are server-side only.

## API Endpoints

### `POST /api/jobs/pull`

Builds queries from the saved resume profile, checks the cache, fetches missing sources from official APIs, matches jobs against the profile, saves results, and returns the top 30 jobs with fit scores.

**Request body:**
```json
{
  "force": false  // optional; if true, bypasses cache entirely
}
```

**Response:**
```json
{
  "jobs": [...],           // array of matched jobs with matchScore, matchedSkills, missingSkills
  "refreshed": true,       // whether the cache was bypassed
  "nextRefreshAt": "...",  // ISO string when next refresh is allowed
  "dailyPullCount": 3,     // how many pulls the user has made today
  "limitReached": false    // whether daily limit was hit
}
```

### `POST /api/jobs/refresh`

Same as pull, but respects the `JOBS_REFRESH_MIN_MINUTES` cooldown (default 60 minutes). If the cached data is fresher than the cooldown, returns the saved results with `{ refreshed: false, nextRefreshAt }`.

**Use case**: User clicks "Refresh" to re-fetch jobs after the cooldown period.

## Adapters (in `lib/jobs/sources/`)

Each adapter exports `fetchJobs()` and returns `RawJob[]`. All adapters:

- Use an 8-second timeout
- Never throw — return `[]` on failure and log the error
- Report their source name on each job

### 1. `adzuna.ts`

- **Endpoint**: `GET https://api.adzuna.com/v1/api/jobs/{country}/search/{page}?app_id&app_key&what&where&results_per_page`
- **Env**: `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`
- **Behavior**: Skipped entirely if either key is missing.
- **Query**: Uses `what` (target titles/skills) and `where` (location from profile).

### 2. `jooble.ts`

- **Endpoint**: `POST https://jooble.org/api/{JOOBLE_API_KEY}` with JSON `{keywords, location}`
- **Env**: `JOOBLE_API_KEY`
- **Behavior**: Skipped if key is missing.

### 3. `remotive.ts`

- **Endpoint**: `GET https://remotive.com/api/remote-jobs`
- **Key**: None required.
- **Rate limit**: At most about 4 fetches per day. The feed is cached in MongoDB for at least 6 hours (`lastRemotiveFetch` tracking). Attribution required: "Remotive".
- **Behavior**: On-cooldown fetches return `[]` and log the wait time.

### 4. `arbeitnow.ts`

- **Endpoint**: `GET https://www.arbeitnow.com/api/job-board-api`
- **Key**: None required.

### 5. `ats.ts`

- **Endpoints**:
  - Greenhouse: `GET https://boards-api.greenhouse.io/v1/boards/{slug}/jobs?content=true`
  - Lever: `GET https://api.lever.co/v0/postings/{slug}?mode=json`
  - Ashby: `GET https://api.ashbyhq.com/posting-api/job-board/{slug}`
- **Config**: Slugs read from `lib/jobs/ats-companies.ts` (ship with 5 example entries: Stripe, Raycast, Notion, Bridgewater, Src Inc).
- **Cache**: Each company's jobs are cached separately.
- **Behavior**: "Do not use Lever data to train models."

## Profile Extraction (`lib/jobs/profile.ts`)

Uses `generateText` with Gemini to extract a profile from the stored resume text:

```typescript
{
  targetTitles: string[]    // max 4
  skills: string[]          // max 25
  seniority: "intern" | "junior" | "mid" | "senior"
  location: string | null
  remotePreferred: boolean
}
```

- Run once per resume and store on the user's resume document
- Reuse the stored profile on later pulls
- Never invent skills that are not in the resume

## Matching (`lib/jobs/match.ts`)

- **Dedupe**: By normalized title + company
- **Scoring** (0-100, deterministic, no Gemini per job):
  - **Skills overlap** (50% weight): How many profile skills appear in the job description
  - **Title match** (25% weight): Exact/substring title/target title overlap
  - **Location fit** (25% weight): Location match or remote preference
  - **Seniority fit** (5% weight): Seniority level alignment
- Returns top 30 jobs with `matchScore`, `matchedSkills`, `missingSkills`

## Cache Schema

### `job_cache` collection

```json
{
  "key": "{source}|{title}|{location}|{remote}",
  "jobs": [...normalized jobs...],
  "fetchedAt": ISODate,
  "source": "adzuna|jooble|remotive|arbeitnow|greenhouse|lever|ashby"
}
```

- TTL index on `fetchedAt` (default 12 hours, configurable via `JOBS_CACHE_TTL_HOURS`)
- Before calling any API, check the cache first

### `user_job_results` collection

```json
{
  "userId": "...",
  "resumeId": "...",
  "jobIds": ["job-id-1", "job-id-2", ...],
  "scores": {"job-id-1": 85, "job-id-2": 72, ...},
  "fetchedAt": ISODate
}
```

- Used to instantly show saved results on subsequent page loads with no API calls
- Also stores the daily pull count for rate limiting

## UI (`app/jobs/page.tsx`)

### States

- **Empty state (no resume)**: Prompts user to upload a resume
- **Empty state (no jobs)**: "No jobs found matching your profile" with option to pull again
- **Loading**: Spinner + "Loading jobs…" message
- **Error**: Alert with the error message
- **Cooldown**: "Already up to date, checked X min ago." shown after daily limit is reached

### Job Card

Each job displays:

- Title (with "Remote" badge if applicable)
- Company
- Location
- Fit score (0-100%)
- Up to 3 matched skills (green outline badges)
- Up to 3 missing skills (gray outline badges)
- Source attribution link
- **"Tailor my resume"** button — opens the existing tailor flow with the job description and title prefilled
- **"Apply"** button — opens the original posting in a new tab (`target=_blank`, `rel="noopener noreferrer"`)

### Tailor Flow Integration

When the user clicks "Tailor my resume" on a job card, they are navigated to `/dashboard` with URL query params:

```
/dashboard?jobTitle=Software%20Engineer&jobDescription=We%20are%20looking%20for%20a...
```

The `ResumeAnalyzer` component reads these params on mount and pre-fills the job description textarea. The user can then proceed with the existing analysis pipeline unchanged — the job description is just another input to the same AI analysis flow.

**Change made**: The `ResumeAnalyzer` now reads `jobDescription`, `jobTitle`, and `jobId` from URL search params (`/dashboard?jobTitle=...&jobDescription=...`). If present and no resume text exists yet, the job description is used as the initial textarea value. This is the "smallest change possible" to the existing flow — no new server routes, no stored draft IDs, just URL params.

### Refresh Button

- Shown after at least one pull has been made
- Displays "Last checked {time}"
- If the cooldown is active (within `JOBS_REFRESH_MIN_MINUTES`), shows "Already up to date, checked X min ago."
- On click, calls `POST /api/jobs/refresh`

## Quality Requirements

- **HTML stripping**: Job descriptions have HTML stripped safely (only plain text kept, max ~6000 chars)
- **Everything escaped**: All rendered content is escaped to prevent XSS
- **No unnecessary dependencies**: Only `zod` for schemas; `class-variance-authority` and `tailwind-merge` already in the project for UI; `abortcontroller-polyfill` not needed (native `AbortController` used)
- **Unit tests**: Added for normalizers, dedupe, match scoring, and cache key logic (see test section below)

## Tests

Unit tests are located in `__tests__/` directories alongside the relevant modules:

- `src/lib/jobs/__tests__/normalizers.test.ts` — Zod schema validation for RawJob and NormalizedJob
- `src/lib/jobs/__tests__/dedupe.test.ts` — `deduplicateJobs()` idempotency
- `src/lib/jobs/__tests__/match.test.ts` — `scoreJobs()` scoring determinism (pre-computed inputs/outputs)
- `src/lib/jobs/__tests__/cache-key.test.ts` — `normaliseCacheKey()` format consistency

Run tests with: `pnpm exec vitest run` or `pnpm test`

## Rate Limits & Risks

| Source | Rate Limit | Cache TTL | Risk |
|---|---|---|---|
| Adzuna | Free tier limits apply | 12h (configurable) | Key missing → source skipped |
| Jooble | Free tier limits apply | 12h (configurable) | Key missing → source skipped |
| Remotive | ~4 fetches/day | 6h enforced in code | Cooldown active → returns `[]` |
| Arbeitnow | Unknown free tier | 12h (configurable) | API downtime → `[]` |
| ATS (Greenhouse/Lever/Ashby) | Depends on company | Per-company cache | Company API changes → `[]` |

**Mitigations**:
- All sources never throw — return `[]` on any error
- `Promise.allSettled` ensures one failed source doesn't block others
- Cache prevents repeated unnecessary calls
- User daily limit (10/pull day) prevents abuse