import { sqliteTable, text, integer, index, primaryKey } from "drizzle-orm/sqlite-core";
export const wishes = sqliteTable("wishes", {
  id: text("id").primaryKey(), uid: text("uid").notNull(), body: text("body").notNull(),
  preference: text("preference"), sharedTopic: text("shared_topic"), autoJoinEmail: text("auto_join_email"), created: integer("created").notNull()
}, t => [index("wish_owner").on(t.uid, t.created), index("wish_shared_topic").on(t.sharedTopic, t.uid)]);
export const circles = sqliteTable("circles", {
  id: text("id").primaryKey(), owner: text("owner").notNull(), topic: text("topic").notNull(),
  title: text("title").notNull(), goal: text("goal").notNull(), created: integer("created").notNull()
});
export const members = sqliteTable("members", {
  circle: text("circle").notNull(), uid: text("uid").notNull(), alias: text("alias").notNull(),
  since: integer("since").notNull()
},t=>[primaryKey({columns:[t.circle,t.uid]}),index("joined_by").on(t.uid)]);
export const steps = sqliteTable("steps", {
  id: text("id").primaryKey(), circle: text("circle").notNull(), author: text("author").notNull(),
  body: text("body").notNull(), volunteer: text("volunteer"), due: text("due"),
  done: integer("done").notNull().default(0), created: integer("created").notNull()
}, t=>[index("circle_plan").on(t.circle,t.created)]);
export const notes = sqliteTable("notes", {
  id: text("id").primaryKey(), circle: text("circle").notNull(), uid: text("uid").notNull(),
  body: text("body").notNull(), created: integer("created").notNull()
}, t=>[index("circle_messages").on(t.circle,t.created)]);
export const settings = sqliteTable("settings", {
  subject: text("subject").primaryKey(), paused: integer("paused").notNull().default(0), tip: text("tip")
});

export const topicConnections = sqliteTable("topic_connections", {
  topic: text("topic").notNull(), uid: text("uid").notNull(), email: text("email").notNull(),
  cohort: integer("cohort").notNull(), joinedAt: integer("joined_at").notNull(), consentVersion: integer("consent_version").notNull().default(0)
}, t => [primaryKey({columns:[t.topic,t.uid]}),index("topic_connections_cohort").on(t.topic,t.cohort)]);

export const topicConnectionLinks = sqliteTable("topic_connection_links", {
 topic: text("topic").primaryKey(), url: text("url").notNull(), linkedBy: text("linked_by").notNull(), linkedAt: integer("linked_at").notNull()
});

export const topicChatCreation=sqliteTable("topic_chat_creation",{
 topic:text("topic").primaryKey(),uid:text("uid").notNull(),requestId:text("request_id").notNull(),reservedAt:integer("reserved_at").notNull()
});
