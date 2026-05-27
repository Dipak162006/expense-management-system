<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Authenticate request
$user = authenticate();
$user_id = $user['user_id'];

$month = isset($_GET['month']) ? intval($_GET['month']) : intval(date('m'));
$year = isset($_GET['year']) ? intval($_GET['year']) : intval(date('Y'));

try {
    // Get all budgets with actual category spend
    $query = "SELECT b.*, c.name as category_name, c.color as category_color, c.icon as category_icon,
              COALESCE((
                  SELECT SUM(amount) FROM expenses 
                  WHERE user_id = :sub_user_id 
                  AND category_id = b.category_id 
                  AND MONTH(expense_date) = :sub_month 
                  AND YEAR(expense_date) = :sub_year
              ), 0.00) as current_spend
              FROM budgets b
              JOIN categories c ON b.category_id = c.id
              WHERE b.user_id = :main_user_id AND b.month = :main_month AND b.year = :main_year";
              
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':sub_user_id' => $user_id,
        ':sub_month' => $month,
        ':sub_year' => $year,
        ':main_user_id' => $user_id,
        ':main_month' => $month,
        ':main_year' => $year
    ]);
    
    $budgets = $stmt->fetchAll();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $budgets
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to load budgets: " . $e->getMessage()
    ]);
}
?>
