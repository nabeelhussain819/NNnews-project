# NNNews aggregator

**Live demo: <https://nnews-project.vercel.app/>**

A news aggregator web application that collects, filters, and displays articles from
multiple news sources in a single clean feed.

Unlike a typical full-stack build, this is a **frontend project with its own
backend-for-frontend**: Next.js route handlers proxy the news APIs so keys stay on the
server and one shared cache serves every user. There is no database.

---

## Features

**Frontend**

- Built with Next.js (App Router), React 19, TypeScript and Tailwind CSS v4
- Debounced real-time search with date, category, publication and author filters
- Filter state lives in the URL, so any view is shareable and back/forward safe
- Hero carousel of the latest headlines plus a live breaking-news ticker
- Article detail pages with related stories from the same publication
- Personalised feed saved per device, plus a responsive mobile layout

**Data layer**

- Three news sources behind one normalised `Article` type
- Server-side TTL cache with request coalescing, shared across all users
- Graceful degradation — a failing provider never blanks the feed
- Per-provider rate-limit cooldown and timeouts
- Brotli/gzip compressed API responses

**Sources**

- The Guardian — Open Platform API
- The New York Times — Article Search API
- BBC News — via NewsAPI.org

---

## Technologies Used

**Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, TanStack Query v5,
Lucide icons, Oswald + DM Sans

**Backend (BFF):** Next.js Route Handlers, in-memory LRU cache

**Infrastructure:** Docker, Docker Compose

---

## Requirements

- Docker and Docker Compose
- Node.js (≥ 20.x) — only for running without Docker
- npm
- At least one news API key (see below)

---

## Setup Instructions

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd news-aggerate
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Add your keys to `.env`:

| Variable | Where to get one | Free tier |
| --- | --- | --- |
| `GUARDIAN_API_KEY` | <https://open-platform.theguardian.com/access/> | 500/day, 12/sec |
| `NYT_API_KEY` | <https://developer.nytimes.com/get-started> | 500/day, **5/min** |
| `NEWS_API_KEY` | <https://newsapi.org/register> | 100/day, localhost only |

Any subset works — a provider without a key is disabled and the rest keep serving.

> **NYT note:** in **My Apps** you must enable the **Article Search API** on the app,
> and use the app's `Key`, not its `App ID`. Both are on the same screen.

### 3. Start Services

```bash
docker compose up --build
```

If port 3000 is already in use:

```bash
HOST_PORT=3001 docker compose up --build
```

### 4. Access Application

- Deployed: <https://nnews-project.vercel.app/>
- App: <http://localhost:3000>
- Articles API: <http://localhost:3000/api/articles>
- Filter vocabulary: <http://localhost:3000/api/meta>

### 5. Useful Commands

```bash
docker compose ps            # container status and health
docker compose logs -f       # follow logs
docker compose down          # stop and remove
```

API keys are read at **runtime**, so rotating a key is a restart, not a rebuild — and
the image is safe to push to a registry.

---

## Key Features

- **Article search and filtering** by keyword, date range, category, publication and author
- **Personalised feed** — saved sources, categories, publications and authors act as
  defaults; an explicit filter always overrides them, field by field
- **Mobile-responsive design** — 1/2/3 column feed, filters collapse into a drawer
- **Load more** pagination, with the latest-news section showing 3 articles per source
- **Partial-results banner** naming any provider that failed and why

---

## Development (Without Docker)

```bash
npm install
cp .env.example .env     # add at least one key
npm run dev              # http://localhost:3000
```

| Command | Description |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

---

## Project Structure

```
src/
├── app/                  # Routes, layout, API route handlers
│   ├── api/articles/     # BFF endpoint the browser calls for news
│   ├── api/meta/         # Static filter vocabulary (no upstream calls)
│   └── article/[id]/     # Article detail page
├── components/           # ui/ layout/ filters/ articles/ preferences/ news/
├── hooks/                # useFilters, useArticles, usePreferences, useLocalStorage
├── lib/
│   ├── providers/        # ← add a news source here and nowhere else
│   ├── server/           # env, http, cache, articles-service (server-only)
│   ├── articles/         # Pure filter / merge / dedupe / facet logic
│   ├── query/            # Query schema, keys, client config
│   └── utils/            # Generic array / date / string / guard helpers
└── types/                # article.ts, filters.ts, api.ts
```

### Adding a fourth news source

1. Create `src/lib/providers/<name>.ts` exporting a `NewsProvider`
2. Add its id to the `ProviderId` union in `src/types/article.ts`
3. Register it in `src/lib/providers/registry.ts`

No component, hook or existing provider changes.

---

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `CACHE_TTL_SECONDS` | `300` | How long a cached result stays fresh |
| `CACHE_STALE_WHILE_REVALIDATE_SECONDS` | `600` | Stale-serve window while refreshing |
| `CACHE_MAX_ENTRIES` | `500` | LRU bound on the cache |
| `UPSTREAM_TIMEOUT_MS` | `8000` | Per-provider timeout |
| `NEWS_API_SOURCES` | `bbc-news` | Which publication NewsAPI serves |
| `HOST_PORT` | `3000` | Docker Compose host port |

Caching is one shared server-side TTL cache with request coalescing
(`src/lib/server/cache.ts`), plus TanStack Query's 5-minute `staleTime` in the browser.
Upstream calls per hour are roughly
`distinct_queries x providers x (3600 / CACHE_TTL_SECONDS)` — independent of how many
people are using the app.

---

## Notes and Trade-offs

- **Cross-provider pagination is approximate.** Each API paginates independently, so
  page *n* requests page *n* from each and blends the results round-robin. Articles are
  de-duplicated across page boundaries.
- **Author and publication filters are applied after fetching**, because no upstream API
  supports them. The server widens its fetch window when one is active and reports
  `total: null` rather than an upstream count that wouldn't match what is shown.
- **Article text is not available.** All three APIs return summaries only, so detail
  pages present the summary and link out to the source.
- **Preferences are per-device** (`localStorage`). There is no account system in scope.
- **NewsAPI's free plan blocks *browser* requests** (CORS is limited to `localhost`).
  Because every call is made server-side with no `Origin` header, this does not apply —
  verified working on the deployed Vercel domain.
