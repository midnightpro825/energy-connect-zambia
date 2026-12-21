CREATE TABLE `ad_events` (
	`token` text PRIMARY KEY NOT NULL,
	`campaign` integer NOT NULL,
	`placement` text NOT NULL,
	`day` text NOT NULL,
	`viewed` integer NOT NULL,
	`clicked` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `campaigns` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`placement` text NOT NULL,
	`name` text NOT NULL,
	`creative` text NOT NULL,
	`state` text NOT NULL,
	`starts` integer NOT NULL,
	`ends` integer NOT NULL,
	`modified` integer NOT NULL,
	`signing_key` text NOT NULL
);
