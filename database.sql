-- DATABASE SCHEMA FOR ELEVATE WORKFORCE SOLUTIONS
-- Compatible with XAMPP / phpMyAdmin / MySQL
-- Normalized database structures with Foreign Key Relationships

-- Create Database
CREATE DATABASE IF NOT EXISTS `elevate_workforce` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `elevate_workforce`;

-- --------------------------------------------------------
-- Table structure for table `users` (Seekers & Admins)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'user') NOT NULL DEFAULT 'user',
  `phone` VARCHAR(50) DEFAULT NULL,
  `profile_image` VARCHAR(511) DEFAULT NULL,
  `resume` VARCHAR(511) DEFAULT NULL,
  `education` VARCHAR(255) DEFAULT NULL,
  `experience` VARCHAR(255) DEFAULT NULL,
  `skills` TEXT DEFAULT NULL, -- Comma-separated list of skills
  `bio` TEXT DEFAULT NULL, -- Personal bio text
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `companies` (Employers)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `companies` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `company_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `website` VARCHAR(255) DEFAULT NULL,
  `location` VARCHAR(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `logo` VARCHAR(511) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `jobs` (Vacancies)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `jobs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `company_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `salary` VARCHAR(100) NOT NULL,
  `location` VARCHAR(255) NOT NULL,
  `job_type` VARCHAR(50) NOT NULL DEFAULT 'Full-time',
  `experience_level` VARCHAR(50) NOT NULL DEFAULT 'Mid Level',
  `description` TEXT NOT NULL,
  `requirements` TEXT DEFAULT NULL, -- Comma-separated or bullet list
  `deadline` DATE DEFAULT NULL,
  `status` ENUM('Active', 'Paused', 'Closed') NOT NULL DEFAULT 'Active',
  `candidates_count` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `applications`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `applications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `job_id` INT NOT NULL,
  `resume` VARCHAR(511) DEFAULT NULL,
  `seeker_education` VARCHAR(255) DEFAULT NULL,
  `seeker_experience` VARCHAR(255) DEFAULT NULL,
  `match_percentage` DECIMAL(5,2) DEFAULT '85.00',
  `status` ENUM('New', 'Reviewing', 'Interviewing', 'Applied', 'Rejected') NOT NULL DEFAULT 'Applied',
  `applied_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `saved_jobs`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `saved_jobs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `job_id` INT NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY `user_job_unique` (`user_id`, `job_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `admin_logs`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `admin_id` INT NOT NULL,
  `action` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`admin_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -- INDEXES FOR PERFORMANCE OPTIMIZATION
CREATE INDEX `idx_job_category` ON `jobs`(`category`);
CREATE INDEX `idx_job_location` ON `jobs`(`location`);
CREATE INDEX `idx_application_user` ON `applications`(`user_id`);
CREATE INDEX `idx_application_status` ON `applications`(`status`);

