-- A connection is backed by at least one wish in the same topic.
-- Repair legacy rows; people can still disconnect while retaining their wish.
DELETE FROM topic_connections WHERE consent_version>=1 AND NOT EXISTS(
  SELECT 1 FROM wishes w WHERE w.uid=topic_connections.uid
  AND coalesce(w.preference,w.ai_topic,w.shared_topic)=topic_connections.topic
);
--> statement-breakpoint
CREATE TRIGGER wish_prune_connection_delete AFTER DELETE ON wishes
BEGIN
  DELETE FROM topic_connections WHERE uid=OLD.uid AND consent_version>=1 AND NOT EXISTS(
    SELECT 1 FROM wishes w WHERE w.uid=OLD.uid AND coalesce(w.preference,w.ai_topic,w.shared_topic)=topic_connections.topic
  );
END;
--> statement-breakpoint
CREATE TRIGGER wish_prune_connection_update AFTER UPDATE OF preference,ai_topic,shared_topic,body ON wishes
WHEN coalesce(OLD.preference,OLD.ai_topic,OLD.shared_topic) IS NOT coalesce(NEW.preference,NEW.ai_topic,NEW.shared_topic)
BEGIN
  DELETE FROM topic_connections WHERE uid=OLD.uid AND consent_version>=1 AND NOT EXISTS(
    SELECT 1 FROM wishes w WHERE w.uid=OLD.uid AND coalesce(w.preference,w.ai_topic,w.shared_topic)=topic_connections.topic
  );
END;
