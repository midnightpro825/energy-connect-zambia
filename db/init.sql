CREATE TABLE IF NOT EXISTS news (
  id SERIAL PRIMARY KEY,
  story TEXT NOT NULL,
  draft TEXT,
  published BIGINT,
  modified BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS subscriptions (
  email TEXT PRIMARY KEY,
  created BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS daily_runs (
  day TEXT PRIMARY KEY,
  checked BIGINT NOT NULL,
  added INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS daily_gate (
  slot INTEGER PRIMARY KEY,
  challenge TEXT NOT NULL,
  expires BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS campaigns (
  id SERIAL PRIMARY KEY,
  placement TEXT NOT NULL,
  name TEXT NOT NULL,
  creative TEXT NOT NULL,
  state TEXT NOT NULL,
  starts BIGINT NOT NULL,
  ends BIGINT NOT NULL,
  modified BIGINT NOT NULL,
  signing_key TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ad_events (
  token TEXT PRIMARY KEY,
  campaign INTEGER NOT NULL,
  placement TEXT NOT NULL,
  day TEXT NOT NULL,
  viewed INTEGER NOT NULL,
  clicked INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS readership (
  bucket TEXT PRIMARY KEY,
  day TEXT NOT NULL,
  action TEXT NOT NULL,
  section TEXT NOT NULL,
  channel TEXT NOT NULL,
  device TEXT NOT NULL,
  country TEXT NOT NULL,
  total INTEGER NOT NULL
);