<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

try {
    $stmt = $db->prepare("SELECT * FROM notifications WHERE user_id = :user_id ORDER BY id DESC LIMIT 50");
    $stmt->execute([':user_id' => $user_id]);
    $notifications = $stmt->fetchAll();
    
    // Count unread notifications
    $unread_stmt = $db->prepare("SELECT COUNT(*) as unread FROM notifications WHERE user_id = :user_id AND is_read = 0");
    $unread_stmt->execute([':user_id' => $user_id]);
    $unread_count = intval($unread_stmt->fetch()['unread']);
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $notifications,
        "unread_count" => $unread_count
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to load notifications: " . $e->getMessage()
    ]);
}
?>
