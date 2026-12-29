ALTER TABLE wishes ADD COLUMN auto_join_email TEXT;
--> statement-breakpoint
CREATE TRIGGER wish_auto_join_insert AFTER INSERT ON wishes
WHEN NEW.auto_join_email IS NOT NULL AND NEW.ai_opt_in=0
BEGIN
  INSERT INTO topic_connections(topic,uid,email,cohort,joined_at,consent_version)
  SELECT NEW.shared_topic,NEW.uid,NEW.auto_join_email,1,NEW.created,3
  WHERE NEW.shared_topic IS NOT NULL AND NOT EXISTS(SELECT 1 FROM settings WHERE subject='t:'||NEW.shared_topic AND paused=1)
  ON CONFLICT(topic,uid) DO UPDATE SET email=excluded.email,cohort=1,consent_version=MAX(topic_connections.consent_version,excluded.consent_version);
  UPDATE wishes SET auto_join_email=NULL WHERE id=NEW.id;
END;
--> statement-breakpoint
CREATE TRIGGER wish_auto_join_review AFTER UPDATE OF shared_topic,ai_reviewed_at ON wishes
WHEN NEW.auto_join_email IS NOT NULL AND NEW.ai_reviewed_at IS NOT NULL
BEGIN
  INSERT INTO topic_connections(topic,uid,email,cohort,joined_at,consent_version)
  SELECT NEW.shared_topic,NEW.uid,NEW.auto_join_email,1,NEW.created,3
  WHERE NEW.shared_topic IS NOT NULL AND NEW.ai_opt_in=1 AND NEW.preference IS NULL
  AND NOT EXISTS(SELECT 1 FROM settings WHERE subject='t:'||NEW.shared_topic AND paused=1)
  ON CONFLICT(topic,uid) DO UPDATE SET email=excluded.email,cohort=1,consent_version=MAX(topic_connections.consent_version,excluded.consent_version);
  UPDATE wishes SET auto_join_email=NULL WHERE id=NEW.id;
END;
