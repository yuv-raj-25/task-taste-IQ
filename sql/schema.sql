CREATE TABLE IF NOT EXISTS org_settings (
  org_id TEXT PRIMARY KEY,
  mode TEXT NOT NULL CHECK (mode IN ('ai', 'human')),
  llm_provider TEXT NOT NULL CHECK (llm_provider IN ('openai', 'gemini')),
  llm_api_key TEXT NOT NULL,
  llm_model TEXT NOT NULL,
  embedding_model TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  org_id TEXT NOT NULL,
  conversation_id TEXT,
  user_id TEXT,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  message TEXT NOT NULL,
  platform TEXT,
  attachment TEXT,
  attachment_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  org_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'processed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
