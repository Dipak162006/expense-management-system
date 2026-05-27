<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Authenticate request (so only logged-in users access)
$user = authenticate();

try {
    $query = "SELECT * FROM categories ORDER BY type ASC, name ASC";
    $stmt = $db->query($query);
    $categories = $stmt->fetchAll();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $categories
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to fetch categories: " . $e->getMessage()
    ]);
}
?>
