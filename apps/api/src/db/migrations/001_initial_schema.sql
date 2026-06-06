CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS investors (
  id TEXT PRIMARY KEY,
  legal_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS holdings_snapshots (
  id TEXT PRIMARY KEY,
  investor_id TEXT NOT NULL REFERENCES investors(id),
  asset_id TEXT NOT NULL,
  available NUMERIC(20, 2) NOT NULL,
  encumbered NUMERIC(20, 2) NOT NULL,
  releasable NUMERIC(20, 2) NOT NULL,
  snapshot_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS pledges (
  id TEXT PRIMARY KEY,
  lifecycle_id TEXT NOT NULL,
  investor_id TEXT NOT NULL REFERENCES investors(id),
  asset_id TEXT NOT NULL,
  amount NUMERIC(20, 2) NOT NULL,
  status TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS releases (
  id TEXT PRIMARY KEY,
  lifecycle_id TEXT NOT NULL,
  pledge_id TEXT NOT NULL REFERENCES pledges(id),
  amount NUMERIC(20, 2) NOT NULL,
  status TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS attestations (
  id TEXT PRIMARY KEY,
  lifecycle_id TEXT NOT NULL,
  pledge_id TEXT REFERENCES pledges(id),
  release_id TEXT REFERENCES releases(id),
  attestation_type TEXT NOT NULL,
  attestation_hash TEXT NOT NULL,
  signature TEXT NOT NULL,
  verified BOOLEAN NOT NULL,
  object_key TEXT,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS lifecycle_events (
  id TEXT PRIMARY KEY,
  lifecycle_id TEXT NOT NULL,
  pledge_id TEXT REFERENCES pledges(id),
  release_id TEXT REFERENCES releases(id),
  event_type TEXT NOT NULL,
  event_payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  correlation_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS mirror_sync_status (
  id TEXT PRIMARY KEY,
  lifecycle_id TEXT NOT NULL,
  mirror_status TEXT NOT NULL,
  retry_count INT NOT NULL DEFAULT 0,
  last_error TEXT,
  last_synced_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pledges_lifecycle_id ON pledges (lifecycle_id);
CREATE INDEX IF NOT EXISTS idx_releases_lifecycle_id ON releases (lifecycle_id);
CREATE INDEX IF NOT EXISTS idx_releases_pledge_id ON releases (pledge_id);
CREATE INDEX IF NOT EXISTS idx_lifecycle_events_lifecycle_id ON lifecycle_events (lifecycle_id);
CREATE INDEX IF NOT EXISTS idx_lifecycle_events_pledge_id ON lifecycle_events (pledge_id);
CREATE INDEX IF NOT EXISTS idx_lifecycle_events_release_id ON lifecycle_events (release_id);
