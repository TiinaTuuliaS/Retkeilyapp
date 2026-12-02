CREATE TABLE IF NOT EXISTS public.privacy_requests (
  id uuid PRIMARY KEY,
  email text NOT NULL CHECK (length(email) <= 254),
  message text NOT NULL CHECK (length(message) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);
