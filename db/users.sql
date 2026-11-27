-- Week 05: bishopric members who can sign in to plan and edit meetings.
-- Passwords are never stored: password_hash holds a bcrypt hash made by scripts/create-leader.mjs.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
