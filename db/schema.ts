import { pgTable, serial, text, integer, bigint } from "drizzle-orm/pg-core";

export const news = pgTable("news", {
  id: serial("id").primaryKey(),
  story: text("story").notNull(),
  draft: text("draft"),
  published: bigint("published", { mode: "number" }),
  modified: bigint("modified", { mode: "number" }).notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  email: text("email").primaryKey(),
  created: bigint("created", { mode: "number" }).notNull(),
});

export const checks = pgTable("daily_runs", {
  day: text("day").primaryKey(),
  checked: bigint("checked", { mode: "number" }).notNull(),
  added: integer("added").notNull(),
});

export const gate = pgTable("daily_gate", {
  slot: integer("slot").primaryKey(),
  challenge: text("challenge").notNull(),
  expires: bigint("expires", { mode: "number" }).notNull(),
});

export const campaigns = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  placement: text("placement").notNull(),
  name: text("name").notNull(),
  creative: text("creative").notNull(),
  state: text("state").notNull(),
  starts: bigint("starts", { mode: "number" }).notNull(),
  ends: bigint("ends", { mode: "number" }).notNull(),
  modified: bigint("modified", { mode: "number" }).notNull(),
  signingKey: text("signing_key").notNull(),
});

export const adEvents = pgTable("ad_events", {
  token: text("token").primaryKey(),
  campaign: integer("campaign").notNull(),
  placement: text("placement").notNull(),
  day: text("day").notNull(),
  viewed: integer("viewed").notNull(),
  clicked: integer("clicked").notNull(),
});

export const readership = pgTable("readership", {
  bucket: text("bucket").primaryKey(),
  day: text("day").notNull(),
  action: text("action").notNull(),
  section: text("section").notNull(),
  channel: text("channel").notNull(),
  device: text("device").notNull(),
  country: text("country").notNull(),
  total: integer("total").notNull(),
});