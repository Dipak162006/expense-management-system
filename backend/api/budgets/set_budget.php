<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Authenticate request
$user = authenticate();
$user_id = $user['user_id'];

$data = json_decode(file_get_contents("php://input"), true);

$category_id = isset($data['category_id']) ? intval($data['category_id']) : 0;
$amount = isset($data['amount']) ? floatval($data['amount']) : 0;
$month = isset($data['month']) ? intval($data['month']) : intval(date('m'));
$year = isset($data['year']) ? intval($data['year']) : intval(date('Y'));

if ($category_id <= 0 || $amount <= 0 || $month < 1 || $month > 12 || $year < 2000) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please provide valid category ID, monthly amount, month, and year."
    ]);
    exit();
}

try {
    // Check if category is expense type
    $cat_q = "SELECT id FROM categories WHERE id = :id AND type = 'expense' LIMIT 1";
    $cat_stmt = $db->prepare($cat_q);
    $cat_stmt->execute([':id' => $category_id]);
    if ($cat_stmt->rowCount() !== 1) {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "Budgets can only be set on expense categories."
        ]);
        exit();
    }
    
    // Upsert budget
    $upsert_q = "INSERT INTO budgets (user_id, category_id, amount, month, year) 
                 VALUES (:user_id, :category_id, :amount, :month, :year) 
                 ON DUPLICATE KEY UPDATE amount = :update_amount";
                 
    $stmt = $db->prepare($upsert_q);
    $stmt->execute([
        ':user_id' => $user_id,
        ':category_id' => $category_id,
        ':amount' => $amount,
        ':month' => $month,
        ':year' => $year,
        ':update_amount' => $amount
    ]);
    
    // Log Activity
    $log_stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (:u, 'Set Budget', :d, :ip)");
    $log_stmt->execute([
        ':u' => $user_id,
        ':d' => "Set monthly budget of $" . $amount . " for category ID " . $category_id . " in " . $month . "/" . $year,
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Budget successfully configured."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to save budget: " . $e->getMessage()
    ]);
}
?>
