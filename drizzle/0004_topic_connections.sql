CREATE TABLE IF NOT EXISTS topic_connections (
  topic TEXT NOT NULL,
  uid TEXT NOT NULL,
  email TEXT NOT NULL,
  cohort INTEGER NOT NULL CHECK(cohort >= 1),
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (topic, uid)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS topic_connections_cohort ON topic_connections(topic, cohort);
