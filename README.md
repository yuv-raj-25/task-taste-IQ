# Task Taste IQ API

Task Taste IQ is a TypeScript/Express service that ingests omni-channel user messages, stores them in Postgres, mirrors the conversation into Qdrant for retrieval, and produces AI (mocked) responses through a configurable workflow. The codebase doubles as a playground for wiring together org-level settings, LLM prompts, and vector search with minimal dependencies.

## Key Features

- **Org-aware routing:** Each request looks up `org_settings` to decide whether to route to humans or AI.
- **Conversation persistence:** Messages land in Postgres for durable storage via `services/messages`.
- **Vector context retrieval:** Conversations are embedded (mock embeddings during local dev) and synced to Qdrant for semantic search.
- **Prompt + LLM abstraction:** `utility/prompt` assembles context-aware prompts; `services/llm` centralizes the model call (currently mocked).
- **TypeScript-first API:** `ts-node-dev` + strict typings keep the server snappy while iterating.

## Project Structure

```
src/
  app.ts            # Express app + middleware
  index.ts          # Server bootstrap
  config/           # DB, Qdrant, env helpers
  routes/           # HTTP routes (workflow, documents placeholder)
  services/         # Org settings, messages, vector DB, LLM façade, etc.
  utility/          # async handler, prompt builder, helpers
```

## Prerequisites

- Node.js 18+ (ESM-ready, fetch support) and npm
- Docker Desktop (for Postgres + Qdrant)
- An OpenAI API key (or keep the mock response)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Environment variables**
   - Copy `.env` (or create `.env.local`) and fill in:
     - `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`
     - `QDRANT_URL`, `QDRANT_COLLECTION`
     - `OPENAI_API_KEY` (only used if you replace the mock LLM call)
3. **Start infrastructure**
   ```bash
   docker compose up -d postgres qdrant
   ```
   - Postgres is exposed on `localhost:5431` by default (mapped to container `5432`).
   - Qdrant is exposed on `localhost:6333`.
4. **Run the dev server**
   ```bash
   npm run dev
   ```
   - Express listens on `PORT` (default `4000`).

## Using the API

### Trigger workflow

```bash
curl -X POST http://localhost:4000/workflow/trigger \
  -H "Content-Type: application/json" \
  -d '{
        "org_id": "org_123",
        "user_id": "user_abc",
        "message": "How can I get my invoice?",
        "platform": "whatsapp",
        "conversation_id": "conv_1"
      }'
```

Sample JSON response:

```json
{
  "mode": "ai",
  "response": "<mock ai response string>",
  "context": [
    { "id": 101, "score": 0.88, "text": "Invoice lookup hint..." }
  ]
}
```

All endpoints respond with JSON bodies, so piping curl output through `jq` works as-is.

Typical flow:

1. Load org config (mode, provider, keys) from Postgres.
2. Save the inbound user message.
3. If mode is `human`, short-circuit and report routing to an agent.
4. Otherwise fetch semantically similar docs from Qdrant, build the prompt, and call the LLM façade.
5. Save the assistant reply and upsert both messages into Qdrant for future context.

### Documents route

`routes/documents.ts` is a placeholder for ingestion endpoints (upload PDFs, sync knowledge bases, etc.). Extend it to push new context into Postgres/Qdrant as needed.

## Development Tips

- The embeddings + LLM are mocked locally to avoid API spend. Swap in real providers through `services/vectorDb.ts` and `services/llm.ts` once keys are available.
- If Qdrant collection schema drifts (dimension mismatch), `ensureCollection()` will recreate it automatically for the mock 16-dim workflow.
- Use `docker compose logs postgres` / `qdrant` to diagnose infra issues.
- Run `npm run build` to transpile into `dist/` for production deployment.

## Roadmap / Next Steps

- Add real LLM + embedding providers tied to `org_settings`.
- Build document ingestion routes and background jobs for bulk syncs.
- Introduce automated tests (Jest or Vitest) for services and utilities.
- Harden auth/observability, add metrics, and deploy via container orchestration.

Happy hacking! 👩‍💻
