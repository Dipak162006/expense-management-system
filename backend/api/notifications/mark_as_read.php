<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

$data = json_decode(file_get_contents("php://input"), true);
$notif_id = isset($data['id']) ? intval($data['id']) : (isset($_GET['id']) ? intval($_GET['id']) : null);

try {
    if ($notif_id) {
        // Mark specific notification as read
        $query = "UPDATE notifications SET is_read = 1 WHERE id = :id AND user_id = :user_id";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':id' => $notif_id,
            ':user_id' => $user_id
        ]);
    } else {
        // Mark all for this user as read
        $query = "UPDATE notifications SET is_read = 1 WHERE user_id = :user_id";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':user_id' => $user_id
        ]);
    }
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Notifications updated successfully."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to update notifications: " . $e->getMessage()
    ]);
}
?>
