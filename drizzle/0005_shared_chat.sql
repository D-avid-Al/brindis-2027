ALTER TABLE topic_connections ADD COLUMN consent_version INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS topic_connection_links (
 topic TEXT PRIMARY KEY,
 url TEXT NOT NULL,
 linked_by TEXT NOT NULL,
 linked_at INTEGER NOT NULL
);
