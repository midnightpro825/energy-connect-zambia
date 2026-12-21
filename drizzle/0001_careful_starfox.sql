CREATE TABLE `daily_runs` (
	`day` text PRIMARY KEY NOT NULL,
	`checked` integer NOT NULL,
	`added` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `daily_gate` (
	`slot` integer PRIMARY KEY NOT NULL,
	`challenge` text NOT NULL,
	`expires` integer NOT NULL
);
