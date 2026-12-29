CREATE TABLE IF NOT EXISTS login_mail_attempts (
  id TEXT PRIMARY KEY NOT NULL,
  email_hash TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_mail_email_idx ON login_mail_attempts(email_hash,created_at);
CREATE INDEX IF NOT EXISTS login_mail_ip_idx ON login_mail_attempts(ip_hash,created_at);
CREATE INDEX IF NOT EXISTS login_mail_time_idx ON login_mail_attempts(created_at);
