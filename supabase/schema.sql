-- Innerloop Postgres Schema (Free Tier, No Auth constraints)
-- Run this block in the Supabase SQL Editor

-- 1. Tables
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  current_group_id UUID
);

CREATE TABLE groups (
  id UUID PRIMARY KEY,
  join_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  current_week INT DEFAULT 1,
  crossword_status TEXT DEFAULT 'COLLECTING' -- COLLECTING, CLUE, LIVE, CLOSED
);

ALTER TABLE users ADD CONSTRAINT fk_user_group FOREIGN KEY (current_group_id) REFERENCES groups(id);

CREATE TABLE weekly_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id),
  user_id UUID REFERENCES users(id),
  week_num INT NOT NULL,
  word TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id, week_num)
);

CREATE TABLE weekly_clues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word_id UUID REFERENCES weekly_words(id),
  user_id UUID REFERENCES users(id),
  clue_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(word_id)
);

CREATE TABLE crosswords (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id),
  week_num INT NOT NULL,
  grid_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, week_num)
);

-- 2. Realtime Enablement (vital for multiplayer crossword and lobby state)
alter publication supabase_realtime add table users;
alter publication supabase_realtime add table groups;
alter publication supabase_realtime add table weekly_words;
alter publication supabase_realtime add table weekly_clues;
alter publication supabase_realtime add table crosswords;
