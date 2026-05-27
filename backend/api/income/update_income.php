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

$income_id = isset($data['id']) ? intval($data['id']) : 0;
$income_date = isset($data['income_date']) ? $data['income_date'] : '';
$party_name = isset($data['party_name']) ? strip_tags($data['party_name']) : '';
$payment_mode = isset($data['payment_mode']) ? strip_tags($data['payment_mode']) : '';
$payment_reason = isset($data['payment_reason']) ? strip_tags($data['payment_reason']) : '';
$remarks = isset($data['remarks']) ? strip_tags($data['remarks']) : '';
$amount = isset($data['amount']) ? floatval($data['amount']) : 0;
$category_id = isset($data['category_id']) && $data['category_id'] !== '' ? intval($data['category_id']) : null;
$is_recurring = isset($data['is_recurring']) ? intval($data['is_recurring']) : 0;

if ($income_id <= 0 || empty($income_date) || empty($party_name) || empty($payment_mode) || empty($payment_reason) || $amount <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please fill out all required fields: income ID, date, party, payment mode, reason, and positive amount."
    ]);
    exit();
}

try {
    // Check ownership
    $check_q = "SELECT id FROM income WHERE id = :id AND user_id = :user_id LIMIT 1";
    $check_stmt = $db->prepare($check_q);
    $check_stmt->execute([':id' => $income_id, ':user_id' => $user_id]);
    
    if ($check_stmt->rowCount() !== 1) {
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "message" => "Access Denied. Income not found or you are not the owner."
        ]);
        exit();
    }
    
    $db->beginTransaction();
    
    $update_q = "UPDATE income SET 
                    income_date = :income_date, 
                    party_name = :party_name, 
                    payment_mode = :payment_mode, 
                    payment_reason = :payment_reason, 
                    remarks = :remarks, 
                    amount = :amount, 
                    category_id = :category_id, 
                    is_recurring = :is_recurring 
                 WHERE id = :id AND user_id = :user_id";
                 
    $stmt = $db->prepare($update_q);
    $stmt->execute([
        ':income_date' => $income_date,
        ':party_name' => $party_name,
        ':payment_mode' => $payment_mode,
        ':payment_reason' => $payment_reason,
        ':remarks' => $remarks,
        ':amount' => $amount,
        ':category_id' => $category_id,
        ':is_recurring' => $is_recurring,
        ':id' => $income_id,
        ':user_id' => $user_id
    ]);
    
    // Log Activity
    $log_stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (:u, 'Update Income', :d, :ip)");
    $log_stmt->execute([
        ':u' => $user_id,
        ':d' => "Updated income ID " . $income_id . " to " . $party_name . " ($" . $amount . ")",
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Income updated successfully."
    ]);
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to update income: " . $e->getMessage()
    ]);
}
?>
