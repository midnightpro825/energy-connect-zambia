CREATE TABLE `readership` (
	`bucket` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`action` text NOT NULL,
	`section` text NOT NULL,
	`channel` text NOT NULL,
	`device` text NOT NULL,
	`country` text NOT NULL,
	`total` integer NOT NULL
);
