CREATE TABLE creators (
  id TEXT PRIMARY KEY,
  clerk_uid TEXT NOT NULL UNIQUE,
  email TEXT,
  name TEXT,
  active_until INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE games (
  id TEXT PRIMARY KEY,
  creator_id TEXT NOT NULL REFERENCES creators(id),
  title TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft','live','closed','cancelled')),
  ends_at INTEGER NOT NULL,
  winner_note TEXT,
  cover_url TEXT,
  blurb TEXT,
  published_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX games_due ON games(status, ends_at);
CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id),
  position INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('reveal','number','pick')),
  prompt TEXT NOT NULL,
  options_json TEXT,
  answer TEXT NOT NULL
);
CREATE TABLE prizes (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id),
  question_id TEXT REFERENCES questions(id),
  rule TEXT NOT NULL DEFAULT 'all',
  min_correct INTEGER,
  title TEXT NOT NULL,
  image_url TEXT,
  description TEXT,
  link TEXT,
  code TEXT
);
CREATE TABLE players (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL REFERENCES games(id),
  name TEXT NOT NULL,
  platform TEXT,
  username TEXT,
  email TEXT,
  token_hash TEXT NOT NULL UNIQUE,
  correct INTEGER,
  total INTEGER,
  created_at INTEGER NOT NULL
);
CREATE TABLE picks (
  player_id TEXT NOT NULL REFERENCES players(id),
  question_id TEXT NOT NULL REFERENCES questions(id),
  value TEXT NOT NULL,
  PRIMARY KEY (player_id, question_id)
);
CREATE TABLE prize_grants (
  player_id TEXT NOT NULL REFERENCES players(id),
  prize_id TEXT NOT NULL REFERENCES prizes(id),
  PRIMARY KEY (player_id, prize_id)
);
CREATE TABLE billing_events (
  provider_ref TEXT PRIMARY KEY,
  creator_id TEXT NOT NULL REFERENCES creators(id),
  amount_cents INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
