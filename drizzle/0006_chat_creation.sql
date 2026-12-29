CREATE TABLE IF NOT EXISTS topic_chat_creation (
 topic TEXT PRIMARY KEY,
 uid TEXT NOT NULL,
 request_id TEXT NOT NULL,
 reserved_at INTEGER NOT NULL
);
