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

$income_date = isset($data['income_date']) ? $data['income_date'] : '';
$party_name = isset($data['party_name']) ? strip_tags($data['party_name']) : '';
$payment_mode = isset($data['payment_mode']) ? strip_tags($data['payment_mode']) : '';
$payment_reason = isset($data['payment_reason']) ? strip_tags($data['payment_reason']) : '';
$remarks = isset($data['remarks']) ? strip_tags($data['remarks']) : '';
$amount = isset($data['amount']) ? floatval($data['amount']) : 0;
$category_id = isset($data['category_id']) && $data['category_id'] !== '' ? intval($data['category_id']) : null;
$is_recurring = isset($data['is_recurring']) ? intval($data['is_recurring']) : 0;

if (empty($income_date) || empty($party_name) || empty($payment_mode) || empty($payment_reason) || $amount <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please fill out all required fields: income date, party name, payment mode, payment reason, and positive amount."
    ]);
    exit();
}

try {
    $db->beginTransaction();
    
    // Insert
    $query = "INSERT INTO income (user_id, income_date, party_name, payment_mode, payment_reason, remarks, amount, category_id, is_recurring) 
              VALUES (:user_id, :income_date, :party_name, :payment_mode, :payment_reason, :remarks, :amount, :category_id, :is_recurring)";
              
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':user_id' => $user_id,
        ':income_date' => $income_date,
        ':party_name' => $party_name,
        ':payment_mode' => $payment_mode,
        ':payment_reason' => $payment_reason,
        ':remarks' => $remarks,
        ':amount' => $amount,
        ':category_id' => $category_id,
        ':is_recurring' => $is_recurring
    ]);
    
    // Log Activity
    $log_query = "INSERT INTO activity_logs (user_id, action, details, ip_address) 
                  VALUES (:user_id, 'Add Income', 'Added income: " . $party_name . " ($" . $amount . ")', :ip)";
    $log_stmt = $db->prepare($log_query);
    $log_stmt->execute([
        ':user_id' => $user_id,
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();

    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "Income added successfully"
    ]);
} catch (PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to add income: " . $e->getMessage()
    ]);
}
?>
