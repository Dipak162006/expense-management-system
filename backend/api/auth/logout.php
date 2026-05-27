<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Authenticate request
$user = authenticate();

try {
    // Log Activity
    $log_query = "INSERT INTO activity_logs (user_id, action, details, ip_address) 
                  VALUES (:user_id, 'Logout', 'User signed out of system', :ip)";
    $log_stmt = $db->prepare($log_query);
    $log_stmt->execute([
        ':user_id' => $user['user_id'],
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);

    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Logged out successfully."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Logout error: " . $e->getMessage()
    ]);
}
?>
