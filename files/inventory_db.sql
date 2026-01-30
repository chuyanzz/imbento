-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jan 30, 2026 at 12:26 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `inventory_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `inventory`
--

CREATE TABLE `inventory` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `quantity` int(11) NOT NULL DEFAULT 0,
  `price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `inventory`
--

INSERT INTO `inventory` (`id`, `name`, `description`, `quantity`, `price`, `created_at`, `updated_at`) VALUES
(1, 'Laptop', 'Dell Inspiron 15, 8GB RAM, 256GB SSD', 15, 799.99, '2026-01-28 14:17:13', '2026-01-28 14:17:13'),
(2, 'Wireless Mouse', 'Logitech M185, 2.4GHz wireless', 49, 19.99, '2026-01-28 14:17:13', '2026-01-30 06:30:50'),
(3, 'USB Cable', 'USB-C to USB-A, 6ft length', 100, 9.99, '2026-01-28 14:17:13', '2026-01-28 14:17:13'),
(4, 'Monitor', '24-inch LED Display, 1080p', 19, 189.99, '2026-01-28 14:17:13', '2026-01-30 06:30:50'),
(5, 'Keyboard', 'Mechanical Gaming Keyboard, RGB', 18, 79.99, '2026-01-28 14:17:13', '2026-01-30 07:22:48'),
(7, 'Headset', '', 8, 20.00, '2026-01-29 03:13:26', '2026-01-30 07:22:48'),
(8, 'REDRAGON M7 PHASER WIRELESS GAMING MOUSE', 'Redragon gaming mouse with 8000+ dpi and glass skates ', 11, 30.00, '2026-01-30 01:14:10', '2026-01-30 07:22:48');

-- --------------------------------------------------------

--
-- Table structure for table `sales`
--

CREATE TABLE `sales` (
  `id` int(11) NOT NULL,
  `transaction_id` varchar(50) NOT NULL,
  `items` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`items`)),
  `subtotal` decimal(10,2) NOT NULL,
  `tax` decimal(10,2) DEFAULT 0.00,
  `total` decimal(10,2) NOT NULL,
  `payment_method` varchar(50) DEFAULT 'cash',
  `amount_paid` decimal(10,2) NOT NULL,
  `change_amount` decimal(10,2) DEFAULT 0.00,
  `cashier` varchar(100) DEFAULT 'Admin',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `user_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `sales`
--

INSERT INTO `sales` (`id`, `transaction_id`, `items`, `subtotal`, `tax`, `total`, `payment_method`, `amount_paid`, `change_amount`, `cashier`, `created_at`, `user_id`) VALUES
(1, 'TXN-20260130-020524-6206', '[{\"id\":7,\"name\":\"Headset\",\"price\":20,\"quantity\":1},{\"id\":5,\"name\":\"Keyboard\",\"price\":79.99,\"quantity\":2}]', 179.98, 21.60, 201.58, 'cash', 300.00, 98.42, 'Admin', '2026-01-30 01:05:24', NULL),
(2, 'TXN-20260130-020612-8284', '[{\"id\":5,\"name\":\"Keyboard\",\"price\":79.99,\"quantity\":3}]', 239.97, 28.80, 268.77, 'cash', 500.00, 231.23, 'Admin', '2026-01-30 01:06:12', NULL),
(3, 'TXN-20260130-020635-5662', '[{\"id\":5,\"name\":\"Keyboard\",\"price\":79.99,\"quantity\":20}]', 1599.80, 191.98, 1791.78, 'cash', 2000.00, 208.22, 'Admin', '2026-01-30 01:06:35', NULL),
(4, 'TXN-20260130-073050-1280', '[{\"id\":4,\"name\":\"Monitor\",\"price\":189.99,\"quantity\":1},{\"id\":2,\"name\":\"Wireless Mouse\",\"price\":19.99,\"quantity\":1},{\"id\":5,\"name\":\"Keyboard\",\"price\":79.99,\"quantity\":1},{\"id\":7,\"name\":\"Headset\",\"price\":20,\"quantity\":1}]', 309.97, 37.20, 347.17, 'cash', 350.00, 2.83, 'Admin', '2026-01-30 06:30:50', NULL),
(5, 'TXN-20260130-073214-2187', '[{\"id\":8,\"name\":\"REDRAGON M7 PHASER WIRELESS GAMING MOUSE\",\"price\":30,\"quantity\":5}]', 150.00, 18.00, 168.00, 'cash', 400.00, 232.00, 'Admin', '2026-01-30 06:32:14', NULL),
(6, 'TXN-20260130-082248-3557', '[{\"id\":8,\"name\":\"REDRAGON M7 PHASER WIRELESS GAMING MOUSE\",\"price\":30,\"quantity\":4},{\"id\":7,\"name\":\"Headset\",\"price\":20,\"quantity\":2},{\"id\":5,\"name\":\"Keyboard\",\"price\":79.99,\"quantity\":1}]', 239.99, 28.80, 268.79, 'cash', 300.00, 31.21, 'Admin', '2026-01-30 07:22:48', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `session_token` varchar(255) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `role` enum('admin','cashier') DEFAULT 'cashier',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `full_name`, `email`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin@imbento.com', 'admin', 1, '2026-01-30 11:05:48', '2026-01-30 11:05:48'),
(2, 'cashier', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Cashier User', 'cashier@imbento.com', 'cashier', 1, '2026-01-30 11:05:48', '2026-01-30 11:05:48'),
(3, 'administrator', 'admin123', 'Admin Jones Edwardo', 'adminjones@hotmail.com', 'admin', 1, '2026-01-30 11:14:52', '2026-01-30 11:14:52');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `inventory`
--
ALTER TABLE `inventory`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `sales`
--
ALTER TABLE `sales`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `transaction_id` (`transaction_id`),
  ADD KEY `idx_transaction_id` (`transaction_id`),
  ADD KEY `idx_created_at` (`created_at`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `session_token` (`session_token`),
  ADD KEY `idx_session_token` (`session_token`),
  ADD KEY `idx_user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `inventory`
--
ALTER TABLE `inventory`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `sales`
--
ALTER TABLE `sales`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `sessions`
--
ALTER TABLE `sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `sales`
--
ALTER TABLE `sales`
  ADD CONSTRAINT `sales_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `sessions`
--
ALTER TABLE `sessions`
  ADD CONSTRAINT `sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
