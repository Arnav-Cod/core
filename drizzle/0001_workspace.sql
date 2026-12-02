CREATE TABLE workspace (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL CONSTRAINT stale_workspace_revision CHECK (revision > 0),
  updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE records (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  position INTEGER NOT NULL,
  body TEXT NOT NULL CHECK (json_valid(body)),
  PRIMARY KEY (collection, id)
);
--> statement-breakpoint
CREATE INDEX records_order ON records (collection, position);
--> statement-breakpoint
CREATE INDEX applicant_email ON records (collection, lower(json_extract(body, '$.email')));
--> statement-breakpoint
CREATE TABLE workspace_fields (
  name TEXT PRIMARY KEY,
  value TEXT NOT NULL CHECK (json_valid(value))
);
--> statement-breakpoint
CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX admin_session_expiry ON admin_sessions (expires);
--> statement-breakpoint
CREATE TABLE rate_limits (
  client TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX rate_limit_expiry ON rate_limits (expires);
