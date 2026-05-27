<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

$data = json_decode(file_get_contents("php://input"), true);
$goal_id = isset($data['id']) ? intval($data['id']) : (isset($_GET['id']) ? intval($_GET['id']) : 0);

if ($goal_id <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please specify a valid goal ID to delete."
    ]);
    exit();
}

try {
    $select_q = "SELECT id, name, target_amount FROM savings_goals WHERE id = :id AND user_id = :user_id LIMIT 1";
    $select_stmt = $db->prepare($select_q);
    $select_stmt->execute([':id' => $goal_id, ':user_id' => $user_id]);
    
    if ($select_stmt->rowCount() !== 1) {
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "message" => "Access Denied. Goal not found or not owned by you."
        ]);
        exit();
    }
    
    $goal = $select_stmt->fetch();
    
    $db->beginTransaction();
    
    $delete_q = "DELETE FROM savings_goals WHERE id = :id AND user_id = :user_id";
    $delete_stmt = $db->prepare($delete_q);
    $delete_stmt->execute([':id' => $goal_id, ':user_id' => $user_id]);
    
    // Log Activity
    $log_stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (:u, 'Delete Goal', :d, :ip)");
    $log_stmt->execute([
        ':u' => $user_id,
        ':d' => "Deleted savings goal: " . $goal['name'] . " ($" . $goal['target_amount'] . ")",
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Savings goal deleted successfully."
    ]);
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to delete savings goal: " . $e->getMessage()
    ]);
}
?>
