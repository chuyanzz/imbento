<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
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

// Route: /sales
if (isset($request[0]) && $request[0] === 'sales') {
    
    // GET all sales
    if ($method === 'GET' && empty($request[1])) {
        $stmt = $pdo->query('SELECT * FROM sales ORDER BY created_at DESC');
        $sales = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($sales);
        exit;
    }
    
    // GET single sale
    elseif ($method === 'GET' && !empty($request[1])) {
        $stmt = $pdo->prepare('SELECT * FROM sales WHERE id = ?');
        $stmt->execute([$request[1]]);
        $sale = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode($sale ?: ['error' => 'Sale not found']);
        exit;
    }
    
    // POST create new sale
    elseif ($method === 'POST') {
        try {
            $pdo->beginTransaction();
            
            // Generate transaction ID
            $transactionId = 'TXN-' . date('Ymd-His') . '-' . rand(1000, 9999);
            
            // Insert sale
            $stmt = $pdo->prepare('INSERT INTO sales (transaction_id, items, subtotal, tax, total, payment_method, amount_paid, change_amount, cashier) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([
                $transactionId,
                json_encode($input['items']),
                $input['subtotal'],
                $input['tax'] ?? 0,
                $input['total'],
                $input['payment_method'] ?? 'cash',
                $input['amount_paid'],
                $input['change_amount'] ?? 0,
                $input['cashier'] ?? 'Admin'
            ]);
            
            // Update inventory quantities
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
    
    // DELETE sale
    elseif ($method === 'DELETE' && !empty($request[1])) {
        $stmt = $pdo->prepare('DELETE FROM sales WHERE id = ?');
        $stmt->execute([$request[1]]);
        echo json_encode(['message' => 'Sale deleted successfully']);
        exit;
    }
    
    else {
        http_response_code(404);
        echo json_encode(['error' => 'Invalid sales endpoint']);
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

    // POST create new item
    elseif ($method === 'POST') {
        $stmt = $pdo->prepare('INSERT INTO inventory (name, description, quantity, price) VALUES (?, ?, ?, ?)');
        $stmt->execute([
            $input['name'],
            $input['description'],
            $input['quantity'],
            $input['price']
        ]);
        echo json_encode(['id' => $pdo->lastInsertId(), 'message' => 'Item created successfully']);
    }

    // PUT update item
    elseif ($method === 'PUT' && !empty($request[0])) {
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

    // DELETE item
    elseif ($method === 'DELETE' && !empty($request[0])) {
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
