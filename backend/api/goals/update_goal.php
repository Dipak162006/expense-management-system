<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

$data = json_decode(file_get_contents("php://input"), true);

$goal_id = isset($data['id']) ? intval($data['id']) : 0;
$name = isset($data['name']) ? strip_tags($data['name']) : '';
$target_amount = isset($data['target_amount']) ? floatval($data['target_amount']) : 0;
$current_amount = isset($data['current_amount']) ? floatval($data['current_amount']) : 0;
$target_date = isset($data['target_date']) && !empty($data['target_date']) ? $data['target_date'] : null;

if ($goal_id <= 0 || empty($name) || $target_amount <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please provide valid goal ID, name, and target amount."
    ]);
    exit();
}

try {
    // Check ownership
    $check_q = "SELECT id, name, target_amount, current_amount FROM savings_goals WHERE id = :id AND user_id = :user_id LIMIT 1";
    $check_stmt = $db->prepare($check_q);
    $check_stmt->execute([':id' => $goal_id, ':user_id' => $user_id]);
    
    if ($check_stmt->rowCount() !== 1) {
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "message" => "Access Denied. Goal not found or not owned by you."
        ]);
        exit();
    }
    
    $old_goal = $check_stmt->fetch();
    
    $db->beginTransaction();
    
    // Update goal
    $update_q = "UPDATE savings_goals SET 
                    name = :name, 
                    target_amount = :target_amount, 
                    current_amount = :current_amount, 
                    target_date = :target_date 
                 WHERE id = :id AND user_id = :user_id";
                 
    $stmt = $db->prepare($update_q);
    $stmt->execute([
        ':name' => $name,
        ':target_amount' => $target_amount,
        ':current_amount' => $current_amount,
        ':target_date' => $target_date,
        ':id' => $goal_id,
        ':user_id' => $user_id
    ]);
    
    // Check if goal was just achieved
    $goal_achieved = false;
    if ($current_amount >= $target_amount && floatval($old_goal['current_amount']) < floatval($old_goal['target_amount'])) {
        $goal_achieved = true;
        
        // Add achievement notification
        $notif_title = "Goal Achieved! 🎉";
        $notif_msg = "Congratulations! You have fully achieved your savings goal '" . htmlspecialchars($name) . "' by saving $" . number_format($current_amount, 2) . "!";
        
        $notif_q = "INSERT INTO notifications (user_id, type, title, message) VALUES (:user_id, 'goal_achieved', :title, :message)";
        $notif_stmt = $db->prepare($notif_q);
        $notif_stmt->execute([
            ':user_id' => $user_id,
            ':title' => $notif_title,
            ':message' => $notif_msg
        ]);
    }
    
    // Log
    $log_stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (:u, 'Update Goal', :d, :ip)");
    $log_stmt->execute([
        ':u' => $user_id,
        ':d' => "Updated savings goal: " . $name . " ($" . $current_amount . " / $" . $target_amount . ")" . ($goal_achieved ? " - ACHIEVED!" : ""),
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Savings goal updated successfully." . ($goal_achieved ? " Goal achieved! 🎉" : ""),
        "goal_achieved" => $goal_achieved
    ]);
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to update savings goal: " . $e->getMessage()
    ]);
}
?>
