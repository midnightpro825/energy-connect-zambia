import {sqliteTable,integer,text} from 'drizzle-orm/sqlite-core';
export const news=sqliteTable('news',{
 id:integer('id').primaryKey({autoIncrement:true}),
 story:text('story').notNull(),
 draft:text('draft'),
 published:integer('published'),
 modified:integer('modified').notNull(),
});
export const subscriptions=sqliteTable('subscriptions',{
 email:text('email').primaryKey(),created:integer('created').notNull()
});
export const checks=sqliteTable('daily_runs',{
 day:text('day').primaryKey(), checked:integer('checked').notNull(), added:integer('added').notNull()
});
export const gate=sqliteTable('daily_gate',{
 slot:integer('slot').primaryKey(), challenge:text('challenge').notNull(), expires:integer('expires').notNull()
});

// Campaign times are UTC milliseconds. End is exclusive (midnight after final CAT date).
export const campaigns=sqliteTable('campaigns',{
 id:integer('id').primaryKey({autoIncrement:true}),
 placement:text('placement').notNull(),
 name:text('name').notNull(),
 creative:text('creative').notNull(),
 state:text('state').notNull(),
 starts:integer('starts').notNull(),
 ends:integer('ends').notNull(),
 modified:integer('modified').notNull(),
 signingKey:text('signing_key').notNull()
});
export const adEvents=sqliteTable('ad_events',{
 token:text('token').primaryKey(),
 campaign:integer('campaign').notNull(),
 placement:text('placement').notNull(),
 day:text('day').notNull(),
 viewed:integer('viewed').notNull(),
 clicked:integer('clicked').notNull()
});
// Daily, aggregate traffic counts. No visitor identifiers or raw referrers.
export const readership=sqliteTable('readership',{
 bucket:text('bucket').primaryKey(),day:text('day').notNull(),
 action:text('action').notNull(),section:text('section').notNull(),
 channel:text('channel').notNull(),device:text('device').notNull(),
 country:text('country').notNull(),total:integer('total').notNull()
});
