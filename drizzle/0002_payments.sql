CREATE TABLE payment_orders (
  order_id TEXT PRIMARY KEY,
  amount_paise INTEGER NOT NULL CHECK (amount_paise >= 100),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  project_id TEXT,
  project_name TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('test', 'live')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  payment_id TEXT UNIQUE,
  captured_at TEXT
);
--> statement-breakpoint
CREATE INDEX payment_orders_captured ON payment_orders(project_id, captured_at)
  WHERE mode = 'live' AND payment_id IS NOT NULL;
--> statement-breakpoint
CREATE TRIGGER payment_recorded AFTER UPDATE OF payment_id ON payment_orders
WHEN OLD.payment_id IS NULL AND NEW.payment_id IS NOT NULL AND NEW.mode = 'live'
BEGIN
  UPDATE workspace SET revision = revision + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 1;
END;
