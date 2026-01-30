<?php
// Generate password hashes for admin123

$password = 'admin123';
$hash = password_hash($password, PASSWORD_DEFAULT);

echo "Password: admin123\n";
echo "Hash: " . $hash . "\n\n";

// Test verification
if (password_verify($password, $hash)) {
    echo "Verification: SUCCESS ✓\n";
} else {
    echo "Verification: FAILED ✗\n";
}

// SQL to insert users
echo "\n\nRun this SQL in phpMyAdmin:\n\n";
echo "USE inventory_db;\n\n";
echo "-- Delete old users if they exist\n";
echo "DELETE FROM users WHERE username IN ('admin', 'cashier');\n\n";
echo "-- Insert new users with correct hash\n";
echo "INSERT INTO users (username, password, full_name, email, role) VALUES\n";
echo "('admin', '" . $hash . "', 'Administrator', 'admin@imbento.com', 'admin');\n\n";

$hash2 = password_hash($password, PASSWORD_DEFAULT);
echo "INSERT INTO users (username, password, full_name, email, role) VALUES\n";
echo "('cashier', '" . $hash2 . "', 'Cashier User', 'cashier@imbento.com', 'cashier');\n";
?>