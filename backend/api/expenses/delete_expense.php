<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Authenticate request
$user = authenticate();
$user_id = $user['user_id'];

// Can receive via query string or JSON payload
$data = json_decode(file_get_contents("php://input"), true);
$expense_id = isset($data['id']) ? intval($data['id']) : (isset($_GET['id']) ? intval($_GET['id']) : 0);

if ($expense_id <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please specify a valid expense ID to delete."
    ]);
    exit();
}

try {
    // Select expense to verify ownership and grab receipt file path
    $select_q = "SELECT id, party_name, amount, receipt_path FROM expenses WHERE id = :id AND user_id = :user_id LIMIT 1";
    $select_stmt = $db->prepare($select_q);
    $select_stmt->execute([':id' => $expense_id, ':user_id' => $user_id]);
    
    if ($select_stmt->rowCount() !== 1) {
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "message" => "Access Denied. Expense not found or not owned by you."
        ]);
        exit();
    }
    
    $expense = $select_stmt->fetch();
    
    // Delete receipt file from local directory
    if (!empty($expense['receipt_path'])) {
        $full_receipt_path = __DIR__ . '/../../' . $expense['receipt_path'];
        if (file_exists($full_receipt_path)) {
            @unlink($full_receipt_path);
        }
    }
    
    $db->beginTransaction();
    
    // Delete database record
    $delete_q = "DELETE FROM expenses WHERE id = :id AND user_id = :user_id";
    $delete_stmt = $db->prepare($delete_q);
    $delete_stmt->execute([':id' => $expense_id, ':user_id' => $user_id]);
    
    // Log Activity
    $log_stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (:u, 'Delete Expense', :d, :ip)");
    $log_stmt->execute([
        ':u' => $user_id,
        ':d' => "Deleted expense: " . $expense['party_name'] . " ($" . $expense['amount'] . ")",
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Expense deleted successfully."
    ]);
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to delete expense: " . $e->getMessage()
    ]);
}
?>
