<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

try {
    // Fetch profile
    $stmt = $db->prepare("SELECT id, username, email, full_name, phone, created_at FROM users WHERE id = :id LIMIT 1");
    $stmt->execute([':id' => $user_id]);
    $profile = $stmt->fetch();
    
    if (!$profile) {
        http_response_code(404);
        echo json_encode([
            "status" => "error",
            "message" => "Profile not found."
        ]);
        exit();
    }
    
    // Fetch recent 10 activity logs
    $log_stmt = $db->prepare("SELECT action, details, ip_address, created_at FROM activity_logs WHERE user_id = :id ORDER BY id DESC LIMIT 10");
    $log_stmt->execute([':id' => $user_id]);
    $logs = $log_stmt->fetchAll();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => [
            "profile" => $profile,
            "logs" => $logs
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to fetch profile: " . $e->getMessage()
    ]);
}
?>
