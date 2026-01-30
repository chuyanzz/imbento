<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Database configuration
$host = 'localhost';
$dbname = 'inventory_db';
$username = 'root';
$password = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$request = explode('/', trim($_SERVER['PATH_INFO'] ?? '', '/'));
$input = json_decode(file_get_contents('php://input'), true);

// Helper function to verify session token
function verifyToken($pdo, $token) {
    if (!$token) return null;
    
    $stmt = $pdo->prepare('
        SELECT u.* FROM users u 
        INNER JOIN sessions s ON u.id = s.user_id 
        WHERE s.session_token = ? AND s.expires_at > NOW() AND u.is_active = 1
    ');
    $stmt->execute([$token]);
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

// Get token from Authorization header
$authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
$token = str_replace('Bearer ', '', $authHeader);
$currentUser = verifyToken($pdo, $token);

// Route: /auth/login
if (isset($request[0]) && $request[0] === 'auth' && isset($request[1]) && $request[1] === 'login' && $method === 'POST') {
    $stmt = $pdo->prepare('SELECT * FROM users WHERE username = ? AND is_active = 1');
    $stmt->execute([$input['username']]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($user && password_verify($input['password'], $user['password'])) {
        // Create session
        $sessionToken = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', strtotime('+24 hours'));
        
        $stmt = $pdo->prepare('INSERT INTO sessions (user_id, session_token, ip_address, user_agent, expires_at) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([
            $user['id'],
            $sessionToken,
            $_SERVER['REMOTE_ADDR'] ?? '',
            $_SERVER['HTTP_USER_AGENT'] ?? '',
            $expiresAt
        ]);
        
        unset($user['password']);
        echo json_encode([
            'success' => true,
            'token' => $sessionToken,
            'user' => $user
        ]);
    } else {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid username or password']);
    }
    exit;
}

// Route: /auth/logout
if (isset($request[0]) && $request[0] === 'auth' && isset($request[1]) && $request[1] === 'logout' && $method === 'POST') {
    if ($token) {
        $stmt = $pdo->prepare('DELETE FROM sessions WHERE session_token = ?');
        $stmt->execute([$token]);
    }
    echo json_encode(['success' => true]);
    exit;
}

// Route: /auth/me (Get current user)
if (isset($request[0]) && $request[0] === 'auth' && isset($request[1]) && $request[1] === 'me' && $method === 'GET') {
    if ($currentUser) {
        unset($currentUser['password']);
        echo json_encode($currentUser);
    } else {
        http_response_code(401);
        echo json_encode(['error' => 'Unauthorized']);
    }
    exit;
}

// Route: /users (Admin only)
if (isset($request[0]) && $request[0] === 'users') {
    if (!$currentUser || $currentUser['role'] !== 'admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Admin access required']);
        exit;
    }
    
    // GET all users
    if ($method === 'GET' && empty($request[1])) {
        $stmt = $pdo->query('SELECT id, username, full_name, email, role, is_active, created_at FROM users ORDER BY created_at DESC');
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($users);
        exit;
    }
    
    // POST create new user
    elseif ($method === 'POST') {
        $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO users (username, password, full_name, email, role) VALUES (?, ?, ?, ?, ?)');
        try {
            $stmt->execute([
                $input['username'],
                $hashedPassword,
                $input['full_name'],
                $input['email'] ?? '',
                $input['role'] ?? 'cashier'
            ]);
            echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(400);
            echo json_encode(['error' => 'Username already exists']);
        }
        exit;
    }
    
    // PUT update user
    elseif ($method === 'PUT' && !empty($request[1])) {
        $userId = $request[1];
        
        if (isset($input['password']) && !empty($input['password'])) {
            $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
            $stmt = $pdo->prepare('UPDATE users SET username = ?, password = ?, full_name = ?, email = ?, role = ?, is_active = ? WHERE id = ?');
            $stmt->execute([
                $input['username'],
                $hashedPassword,
                $input['full_name'],
                $input['email'] ?? '',
                $input['role'] ?? 'cashier',
                $input['is_active'] ?? 1,
                $userId
            ]);
        } else {
            $stmt = $pdo->prepare('UPDATE users SET username = ?, full_name = ?, email = ?, role = ?, is_active = ? WHERE id = ?');
            $stmt->execute([
                $input['username'],
                $input['full_name'],
                $input['email'] ?? '',
                $input['role'] ?? 'cashier',
                $input['is_active'] ?? 1,
                $userId
            ]);
        }
        echo json_encode(['success' => true]);
        exit;
    }
    
    // DELETE user
    elseif ($method === 'DELETE' && !empty($request[1])) {
        $stmt = $pdo->prepare('DELETE FROM users WHERE id = ? AND id != ?');
        $stmt->execute([$request[1], $currentUser['id']]); // Can't delete yourself
        echo json_encode(['success' => true]);
        exit;
    }
}

// Require authentication for protected routes
$protectedRoutes = ['sales', 'inventory'];
if (in_array($request[0] ?? '', $protectedRoutes) && !$currentUser) {
    http_response_code(401);
    echo json_encode(['error' => 'Authentication required']);
    exit;
}

// Route: /sales
if (isset($request[0]) && $request[0] === 'sales') {
    
    // GET all sales
    if ($method === 'GET' && empty($request[1])) {
        $stmt = $pdo->query('SELECT s.*, u.full_name as cashier_name FROM sales s LEFT JOIN users u ON s.user_id = u.id ORDER BY s.created_at DESC');
        $sales = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($sales);
        exit;
    }
    
    // POST create new sale
    elseif ($method === 'POST') {
        try {
            $pdo->beginTransaction();
            
            $transactionId = 'TXN-' . date('Ymd-His') . '-' . rand(1000, 9999);
            
            $stmt = $pdo->prepare('INSERT INTO sales (transaction_id, items, subtotal, tax, total, payment_method, amount_paid, change_amount, cashier, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([
                $transactionId,
                json_encode($input['items']),
                $input['subtotal'],
                $input['tax'] ?? 0,
                $input['total'],
                $input['payment_method'] ?? 'cash',
                $input['amount_paid'],
                $input['change_amount'] ?? 0,
                $currentUser['full_name'],
                $currentUser['id']
            ]);
            
            foreach ($input['items'] as $item) {
                $stmt = $pdo->prepare('UPDATE inventory SET quantity = quantity - ? WHERE id = ?');
                $stmt->execute([$item['quantity'], $item['id']]);
            }
            
            $pdo->commit();
            echo json_encode([
                'success' => true,
                'transaction_id' => $transactionId,
                'sale_id' => $pdo->lastInsertId()
            ]);
            exit;
        } catch (Exception $e) {
            $pdo->rollBack();
            echo json_encode(['error' => 'Sale failed: ' . $e->getMessage()]);
            exit;
        }
    }
    
    // DELETE sale (Admin only)
    elseif ($method === 'DELETE' && !empty($request[1])) {
        if ($currentUser['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Admin access required']);
            exit;
        }
        $stmt = $pdo->prepare('DELETE FROM sales WHERE id = ?');
        $stmt->execute([$request[1]]);
        echo json_encode(['message' => 'Sale deleted successfully']);
        exit;
    }
}

// Route: /inventory (existing routes)
else {
    // GET all items
    if ($method === 'GET' && empty($request[0])) {
        $stmt = $pdo->query('SELECT * FROM inventory ORDER BY id DESC');
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($items);
    }

    // GET single item
    elseif ($method === 'GET' && !empty($request[0])) {
        $stmt = $pdo->prepare('SELECT * FROM inventory WHERE id = ?');
        $stmt->execute([$request[0]]);
        $item = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode($item ?: ['error' => 'Item not found']);
    }

    // POST create new item (Admin only)
    elseif ($method === 'POST') {
        if ($currentUser['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Admin access required']);
            exit;
        }
        $stmt = $pdo->prepare('INSERT INTO inventory (name, description, quantity, price) VALUES (?, ?, ?, ?)');
        $stmt->execute([
            $input['name'],
            $input['description'],
            $input['quantity'],
            $input['price']
        ]);
        echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Item created successfully']);
    }

    // PUT update item (Admin only)
    elseif ($method === 'PUT' && !empty($request[0])) {
        if ($currentUser['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Admin access required']);
            exit;
        }
        $stmt = $pdo->prepare('UPDATE inventory SET name = ?, description = ?, quantity = ?, price = ? WHERE id = ?');
        $stmt->execute([
            $input['name'],
            $input['description'],
            $input['quantity'],
            $input['price'],
            $request[0]
        ]);
        echo json_encode(['message' => 'Item updated successfully']);
    }

    // DELETE item (Admin only)
    elseif ($method === 'DELETE' && !empty($request[0])) {
        if ($currentUser['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Admin access required']);
            exit;
        }
        $stmt = $pdo->prepare('DELETE FROM inventory WHERE id = ?');
        $stmt->execute([$request[0]]);
        echo json_encode(['message' => 'Item deleted successfully']);
    }

    else {
        http_response_code(404);
        echo json_encode(['error' => 'Invalid endpoint']);
    }
}
?>