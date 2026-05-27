<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Authenticate request
$user = authenticate();
$user_id = $user['user_id'];

// Read filters and pagination
$page = isset($_GET['page']) ? intval($_GET['page']) : 1;
$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 10;
$offset = ($page - 1) * $limit;

$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$category_id = isset($_GET['category_id']) && $_GET['category_id'] !== '' ? intval($_GET['category_id']) : null;
$start_date = isset($_GET['start_date']) ? $_GET['start_date'] : '';
$end_date = isset($_GET['end_date']) ? $_GET['end_date'] : '';

try {
    // Build SQL query dynamically
    $where_clauses = ["e.user_id = :user_id"];
    $params = [':user_id' => $user_id];
    
    if (!empty($search)) {
        $where_clauses[] = "(e.party_name LIKE :search OR e.payment_reason LIKE :search OR e.remarks LIKE :search)";
        $params[':search'] = '%' . $search . '%';
    }
    
    if ($category_id !== null) {
        $where_clauses[] = "e.category_id = :category_id";
        $params[':category_id'] = $category_id;
    }
    
    if (!empty($start_date)) {
        $where_clauses[] = "e.expense_date >= :start_date";
        $params[':start_date'] = $start_date;
    }
    
    if (!empty($end_date)) {
        $where_clauses[] = "e.expense_date <= :end_date";
        $params[':end_date'] = $end_date;
    }
    
    $where_sql = implode(" AND ", $where_clauses);
    
    // Count query for pagination totals
    $count_q = "SELECT COUNT(*) as total FROM expenses e WHERE " . $where_sql;
    $count_stmt = $db->prepare($count_q);
    $count_stmt->execute($params);
    $total_records = intval($count_stmt->fetch()['total']);
    $total_pages = ceil($total_records / $limit);
    
    // Main query with JOIN to fetch category name/color/icon
    $query = "SELECT e.*, c.name as category_name, c.color as category_color, c.icon as category_icon 
              FROM expenses e
              LEFT JOIN categories c ON e.category_id = c.id
              WHERE " . $where_sql . "
              ORDER BY e.expense_date DESC, e.id DESC 
              LIMIT :limit OFFSET :offset";
              
    $stmt = $db->prepare($query);
    
    // Bind all dynamic search criteria
    foreach ($params as $key => $val) {
        $stmt->bindValue($key, $val);
    }
    
    // Bind pagination limits securely as integers
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    
    $stmt->execute();
    $expenses = $stmt->fetchAll();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "data" => $expenses,
        "pagination" => [
            "total_records" => $total_records,
            "total_pages" => $total_pages,
            "current_page" => $page,
            "limit" => $limit
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to fetch expenses: " . $e->getMessage()
    ]);
}
?>
