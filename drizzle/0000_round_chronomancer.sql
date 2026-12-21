CREATE TABLE `news` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`story` text NOT NULL,
	`draft` text,
	`published` integer,
	`modified` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`email` text PRIMARY KEY NOT NULL,
	`created` integer NOT NULL
);
