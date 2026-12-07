-- codebymamoon.com — MySQL tables (same structure `npx prisma db push` creates).
-- Use this only if you cannot run Prisma from your computer: open Hostinger →
-- Databases → phpMyAdmin → select your database → Import → choose this file.
-- Default content (admin user, profile, services, FAQs…) is created automatically
-- the first time the website starts.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(191) NOT NULL,
  `name` VARCHAR(100) NOT NULL DEFAULT 'Admin',
  `passwordHash` VARCHAR(100) NOT NULL,
  `tokenVersion` INT NOT NULL DEFAULT 0,
  `failedLogins` INT NOT NULL DEFAULT 0,
  `lockedUntil` DATETIME(3) NULL,
  `lastLoginAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `admin_users_email_key`(`email`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `posts` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `excerpt` VARCHAR(500) NOT NULL DEFAULT '',
  `content` LONGTEXT NOT NULL,
  `coverImage` VARCHAR(600) NOT NULL DEFAULT '',
  `tags` JSON NOT NULL,
  `published` BOOLEAN NOT NULL DEFAULT false,
  `publishedAt` DATETIME(3) NULL,
  `readingMinutes` INT NOT NULL DEFAULT 1,
  `metaTitle` VARCHAR(160) NOT NULL DEFAULT '',
  `metaDescription` VARCHAR(320) NOT NULL DEFAULT '',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `posts_slug_key`(`slug`),
  INDEX `posts_published_publishedAt_idx`(`published`, `publishedAt`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `faqs` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `question` VARCHAR(255) NOT NULL,
  `answer` TEXT NOT NULL,
  `keywords` JSON NOT NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `order` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `faqs_isActive_order_idx`(`isActive`, `order`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `profile` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `key` VARCHAR(20) NOT NULL DEFAULT 'main',
  `name` VARCHAR(80) NOT NULL DEFAULT 'Mamoon',
  `brand` VARCHAR(60) NOT NULL DEFAULT 'CodeByMamoon',
  `headline` VARCHAR(255) NOT NULL DEFAULT '',
  `tagline` VARCHAR(500) NOT NULL DEFAULT '',
  `roles` JSON NOT NULL,
  `avatarUrl` VARCHAR(600) NOT NULL DEFAULT '',
  `bio` TEXT NOT NULL,
  `resumeUrl` VARCHAR(600) NOT NULL DEFAULT '',
  `email` VARCHAR(160) NOT NULL DEFAULT '',
  `phone` VARCHAR(40) NOT NULL DEFAULT '',
  `whatsapp` VARCHAR(40) NOT NULL DEFAULT '',
  `location` VARCHAR(120) NOT NULL DEFAULT '',
  `availability` VARCHAR(80) NOT NULL DEFAULT '',
  `socials` JSON NOT NULL,
  `stats` JSON NOT NULL,
  `techStack` JSON NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `profile_key_key`(`key`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `settings` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `key` VARCHAR(20) NOT NULL DEFAULT 'site',
  `siteName` VARCHAR(60) NOT NULL DEFAULT 'CodeByMamoon',
  `metaTitle` VARCHAR(160) NOT NULL DEFAULT '',
  `metaDescription` VARCHAR(320) NOT NULL DEFAULT '',
  `keywords` JSON NOT NULL,
  `ogImage` VARCHAR(600) NOT NULL DEFAULT '',
  `twitterHandle` VARCHAR(30) NOT NULL DEFAULT '',
  `googleVerification` VARCHAR(120) NOT NULL DEFAULT '',
  `bingVerification` VARCHAR(120) NOT NULL DEFAULT '',
  `gaMeasurementId` VARCHAR(20) NOT NULL DEFAULT '',
  `priceRange` VARCHAR(10) NOT NULL DEFAULT '$$',
  `areaServed` JSON NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `settings_key_key`(`key`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `projects` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(140) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `category` VARCHAR(30) NOT NULL DEFAULT 'fullstack',
  `summary` VARCHAR(500) NOT NULL DEFAULT '',
  `description` TEXT NOT NULL,
  `challenge` TEXT NOT NULL,
  `solution` TEXT NOT NULL,
  `results` JSON NOT NULL,
  `client` VARCHAR(100) NOT NULL DEFAULT '',
  `year` VARCHAR(10) NOT NULL DEFAULT '',
  `coverImage` VARCHAR(600) NOT NULL DEFAULT '',
  `gallery` JSON NOT NULL,
  `techStack` JSON NOT NULL,
  `liveUrl` VARCHAR(600) NOT NULL DEFAULT '',
  `repoUrl` VARCHAR(600) NOT NULL DEFAULT '',
  `featured` BOOLEAN NOT NULL DEFAULT false,
  `published` BOOLEAN NOT NULL DEFAULT true,
  `order` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `projects_slug_key`(`slug`),
  INDEX `projects_published_order_idx`(`published`, `order`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `services` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `icon` VARCHAR(40) NOT NULL DEFAULT 'Sparkles',
  `summary` VARCHAR(500) NOT NULL DEFAULT '',
  `features` JSON NOT NULL,
  `pricing` VARCHAR(80) NOT NULL DEFAULT '',
  `engagement` VARCHAR(160) NOT NULL DEFAULT '',
  `accent` VARCHAR(20) NOT NULL DEFAULT 'violet',
  `published` BOOLEAN NOT NULL DEFAULT true,
  `order` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `services_slug_key`(`slug`),
  INDEX `services_published_order_idx`(`published`, `order`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `messages` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(40) NOT NULL DEFAULT '',
  `service` VARCHAR(120) NOT NULL DEFAULT '',
  `budget` VARCHAR(60) NOT NULL DEFAULT '',
  `details` TEXT NOT NULL,
  `status` ENUM('unread', 'read', 'replied') NOT NULL DEFAULT 'unread',
  `emailSent` BOOLEAN NOT NULL DEFAULT false,
  `emailError` VARCHAR(300) NOT NULL DEFAULT '',
  `ip` VARCHAR(64) NOT NULL DEFAULT '',
  `userAgent` VARCHAR(300) NOT NULL DEFAULT '',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `messages_status_createdAt_idx`(`status`, `createdAt`),
  INDEX `messages_createdAt_idx`(`createdAt`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
