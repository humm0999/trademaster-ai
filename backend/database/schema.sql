-- TRADEMASTER AI - MySQL 8.0+ Database Schema
-- Charset: utf8mb4 for full Marathi (Devanagari) & English support

CREATE DATABASE IF NOT EXISTS `trademaster_ai`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `trademaster_ai`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(190) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `preferred_lang` ENUM('en', 'mr') NOT NULL DEFAULT 'en',
  `capital_inr` DECIMAL(14,2) NOT NULL DEFAULT 100000.00,
  `risk_per_trade_pct` DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  `daily_max_loss_inr` DECIMAL(14,2) NOT NULL DEFAULT 3000.00,
  `live_orders_unlocked` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `broker_connections` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `broker_code` ENUM('upstox','zerodha','angelone','dhan','fyers','groww') NOT NULL,
  `encrypted_access_token` TEXT DEFAULT NULL,
  `token_iv` VARCHAR(64) DEFAULT NULL,
  `token_tag` VARCHAR(64) DEFAULT NULL,
  `token_expires_at` DATETIME DEFAULT NULL,
  `status` ENUM('DISCONNECTED','CONNECTED','EXPIRED') NOT NULL DEFAULT 'DISCONNECTED',
  `live_order_confirmed` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_user_broker` (`user_id`, `broker_code`),
  CONSTRAINT `fk_broker_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `watchlists` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `list_name` VARCHAR(80) NOT NULL DEFAULT 'Default Watchlist',
  `symbol` VARCHAR(24) NOT NULL,
  `exchange` ENUM('NSE','BSE') NOT NULL DEFAULT 'NSE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_user_symbol` (`user_id`, `list_name`, `symbol`),
  CONSTRAINT `fk_watch_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `alert_rules` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `symbol` VARCHAR(24) NOT NULL,
  `condition_type` VARCHAR(48) NOT NULL,
  `threshold_value` VARCHAR(64) NOT NULL,
  `frequency` ENUM('ONCE','EVERY_5M','EVERY_15M') NOT NULL DEFAULT 'ONCE',
  `cooldown_minutes` INT UNSIGNED NOT NULL DEFAULT 15,
  `channel_browser` TINYINT(1) NOT NULL DEFAULT 1,
  `channel_sound` TINYINT(1) NOT NULL DEFAULT 1,
  `channel_telegram` TINYINT(1) NOT NULL DEFAULT 0,
  `channel_email` TINYINT(1) NOT NULL DEFAULT 0,
  `is_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `last_triggered_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_alert_user_enabled` (`user_id`, `is_enabled`),
  CONSTRAINT `fk_alert_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `alert_history` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `alert_rule_id` BIGINT UNSIGNED DEFAULT NULL,
  `symbol` VARCHAR(24) NOT NULL,
  `condition_type` VARCHAR(48) NOT NULL,
  `message_en` VARCHAR(512) NOT NULL,
  `message_mr` VARCHAR(512) NOT NULL,
  `trigger_price` DECIMAL(12,2) NOT NULL,
  `exit_execution_type` ENUM('ALERT_TRIGGERED_EXIT','BROKER_EXECUTED_EXIT') DEFAULT NULL,
  `triggered_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_hist_user_time` (`user_id`, `triggered_at`),
  CONSTRAINT `fk_hist_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `paper_trades` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `symbol` VARCHAR(24) NOT NULL,
  `side` ENUM('BUY','SELL') NOT NULL,
  `quantity` INT UNSIGNED NOT NULL,
  `entry_price` DECIMAL(12,2) NOT NULL,
  `initial_stop_loss` DECIMAL(12,2) NOT NULL,
  `active_stop_loss` DECIMAL(12,2) NOT NULL,
  `target_1` DECIMAL(12,2) NOT NULL,
  `target_2` DECIMAL(12,2) NOT NULL,
  `trailing_mode` ENUM('NONE','FIXED_POINTS','PERCENTAGE','ATR') NOT NULL DEFAULT 'NONE',
  `trailing_value` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `status` ENUM('OPEN','CLOSED') NOT NULL DEFAULT 'OPEN',
  `exit_price` DECIMAL(12,2) DEFAULT NULL,
  `realized_pnl` DECIMAL(14,2) DEFAULT NULL,
  `exit_reason` VARCHAR(120) DEFAULT NULL,
  `exit_execution_type` ENUM('ALERT_TRIGGERED_EXIT','BROKER_EXECUTED_EXIT') DEFAULT NULL,
  `opened_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `closed_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_trades_user_status` (`user_id`, `status`),
  CONSTRAINT `fk_trade_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `trade_journal` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `symbol` VARCHAR(24) NOT NULL,
  `side` ENUM('BUY','SELL') NOT NULL,
  `setup_name` VARCHAR(120) NOT NULL,
  `entry_price` DECIMAL(12,2) NOT NULL,
  `exit_price` DECIMAL(12,2) NOT NULL,
  `stop_loss` DECIMAL(12,2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL,
  `pnl_inr` DECIMAL(14,2) NOT NULL,
  `r_multiple` DECIMAL(6,2) NOT NULL,
  `rule_followed` TINYINT(1) NOT NULL DEFAULT 1,
  `notes` TEXT,
  `trade_date` DATE NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_journal_user_date` (`user_id`, `trade_date`),
  CONSTRAINT `fk_journal_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `api_rate_limits` (
  `rate_key` VARCHAR(128) NOT NULL,
  `hits` INT UNSIGNED NOT NULL DEFAULT 1,
  `window_start` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`rate_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
