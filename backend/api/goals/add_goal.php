<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

$data = json_decode(file_get_contents("php://input"), true);

$name = isset($data['name']) ? strip_tags($data['name']) : '';
$target_amount = isset($data['target_amount']) ? floatval($data['target_amount']) : 0;
$current_amount = isset($data['current_amount']) ? floatval($data['current_amount']) : 0;
$target_date = isset($data['target_date']) && !empty($data['target_date']) ? $data['target_date'] : null;

if (empty($name) || $target_amount <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please provide a valid goal name and target amount."
    ]);
    exit();
}

try {
    $db->beginTransaction();
    
    $query = "INSERT INTO savings_goals (user_id, name, target_amount, current_amount, target_date) 
              VALUES (:user_id, :name, :target_amount, :current_amount, :target_date)";
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':user_id' => $user_id,
        ':name' => $name,
        ':target_amount' => $target_amount,
        ':current_amount' => $current_amount,
        ':target_date' => $target_date
    ]);
    
    // Log
    $log_stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (:u, 'Create Savings Goal', :d, :ip)");
    $log_stmt->execute([
        ':u' => $user_id,
        ':d' => "Created savings goal: " . $name . " ($" . $target_amount . ")",
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();
    
    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "Savings goal added successfully."
    ]);
} catch (PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to add goal: " . $e->getMessage()
    ]);
}
?>
