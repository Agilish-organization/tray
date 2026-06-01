-- Landing page demand smoke-test tables

CREATE TABLE IF NOT EXISTS email_signups (
  id          SERIAL PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,
  source      TEXT NOT NULL DEFAULT 'landing',
  signed_up_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS page_views (
  id          SERIAL PRIMARY KEY,
  path        TEXT NOT NULL,
  referrer    TEXT,
  user_agent  TEXT,
  viewed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
