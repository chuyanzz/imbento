-- Create the database
CREATE DATABASE IF NOT EXISTS inventory_db;

-- Use the database
USE inventory_db;

-- Create inventory table
CREATE TABLE IF NOT EXISTS inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    quantity INT NOT NULL DEFAULT 0,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO inventory (name, description, quantity, price) VALUES
('Laptop', 'Dell Inspiron 15, 8GB RAM, 256GB SSD', 15, 799.99),
('Wireless Mouse', 'Logitech M185, 2.4GHz wireless', 50, 19.99),
('USB Cable', 'USB-C to USB-A, 6ft length', 100, 9.99),
('Monitor', '24-inch LED Display, 1080p', 20, 189.99),
('Keyboard', 'Mechanical Gaming Keyboard, RGB', 30, 79.99);
