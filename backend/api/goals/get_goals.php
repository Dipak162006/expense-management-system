<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

try {
    $stmt = $db->prepare("SELECT * FROM savings_goals WHERE user_id = :user_id ORDER BY id DESC");
    $stmt->execute([':user_id' => $user_id]);
    $goals = $stmt->fetchAll();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $goals
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to load savings goals: " . $e->getMessage()
    ]);
}
?>
