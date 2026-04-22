-- Postgres production schema (placeholder migration)

CREATE TABLE IF NOT EXISTS bio_runs (
  id UUID PRIMARY KEY,
  intake_mode TEXT NOT NULL,
  form_id TEXT NOT NULL,
  submission_id TEXT NOT NULL,
  provider_display_name TEXT NOT NULL,
  status TEXT NOT NULL,
  prompt_version TEXT NOT NULL,
  reference_version TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS generated_drafts (
  id UUID PRIMARY KEY,
  bio_run_id UUID NOT NULL REFERENCES bio_runs(id),
  epic_draft TEXT NOT NULL,
  epic_char_count INTEGER NOT NULL,
  gbp_draft TEXT NOT NULL,
  gbp_char_count INTEGER NOT NULL,
  doc_url TEXT,
  review_surface_type TEXT,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS review_artifacts (
  id UUID PRIMARY KEY,
  bio_run_id UUID NOT NULL REFERENCES bio_runs(id),
  source_type TEXT NOT NULL,
  source_url TEXT,
  source_file_path TEXT,
  uploaded_by TEXT,
  uploaded_at TIMESTAMPTZ,
  raw_review_text TEXT,
  parsed_final_epic TEXT,
  parsed_final_gbp TEXT,
  editor_notes TEXT,
  extraction_status TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS reference_jobs (
  id UUID PRIMARY KEY,
  bio_run_id UUID NOT NULL REFERENCES bio_runs(id),
  status TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
