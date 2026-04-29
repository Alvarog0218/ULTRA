CREATE TABLE IF NOT EXISTS bot_events (
  id BIGSERIAL PRIMARY KEY,
  event_type TEXT NOT NULL,
  message_id TEXT,
  phone TEXT,
  payload JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bot_events_message_id ON bot_events(message_id);
CREATE INDEX IF NOT EXISTS idx_bot_events_phone ON bot_events(phone);
CREATE INDEX IF NOT EXISTS idx_bot_events_created_at ON bot_events(created_at DESC);

CREATE TABLE IF NOT EXISTS processed_messages (
  id BIGSERIAL PRIMARY KEY,
  message_id TEXT UNIQUE NOT NULL,
  phone TEXT,
  processed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_processed_messages_phone ON processed_messages(phone);

CREATE TABLE IF NOT EXISTS bot_messages (
  id BIGSERIAL PRIMARY KEY,
  message_id TEXT,
  direction TEXT NOT NULL,
  phone TEXT NOT NULL,
  body TEXT,
  intent TEXT,
  status TEXT DEFAULT 'received',
  raw_payload JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bot_messages_message_id ON bot_messages(message_id);
CREATE INDEX IF NOT EXISTS idx_bot_messages_phone ON bot_messages(phone);
CREATE INDEX IF NOT EXISTS idx_bot_messages_created_at ON bot_messages(created_at DESC);

CREATE TABLE IF NOT EXISTS bot_errors (
  id BIGSERIAL PRIMARY KEY,
  source TEXT,
  phone TEXT,
  message_id TEXT,
  error_message TEXT,
  raw_payload JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bot_errors_message_id ON bot_errors(message_id);
CREATE INDEX IF NOT EXISTS idx_bot_errors_phone ON bot_errors(phone);
CREATE INDEX IF NOT EXISTS idx_bot_errors_created_at ON bot_errors(created_at DESC);
