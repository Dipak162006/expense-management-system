<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Authenticate request
$user = authenticate();
$user_id = $user['user_id'];

// Get data from POST (could be JSON or form-data for uploads)
$is_multipart = isset($_SERVER['CONTENT_TYPE']) && strpos($_SERVER['CONTENT_TYPE'], 'multipart/form-data') !== false;

if ($is_multipart) {
    $expense_date = isset($_POST['expense_date']) ? $_POST['expense_date'] : '';
    $party_name = isset($_POST['party_name']) ? strip_tags($_POST['party_name']) : '';
    $payment_mode = isset($_POST['payment_mode']) ? strip_tags($_POST['payment_mode']) : '';
    $payment_reason = isset($_POST['payment_reason']) ? strip_tags($_POST['payment_reason']) : '';
    $remarks = isset($_POST['remarks']) ? strip_tags($_POST['remarks']) : '';
    $amount = isset($_POST['amount']) ? floatval($_POST['amount']) : 0;
    $category_id = isset($_POST['category_id']) && $_POST['category_id'] !== '' ? intval($_POST['category_id']) : null;
    $is_recurring = isset($_POST['is_recurring']) ? intval($_POST['is_recurring']) : 0;
} else {
    $data = json_decode(file_get_contents("php://input"), true);
    $expense_date = isset($data['expense_date']) ? $data['expense_date'] : '';
    $party_name = isset($data['party_name']) ? strip_tags($data['party_name']) : '';
    $payment_mode = isset($data['payment_mode']) ? strip_tags($data['payment_mode']) : '';
    $payment_reason = isset($data['payment_reason']) ? strip_tags($data['payment_reason']) : '';
    $remarks = isset($data['remarks']) ? strip_tags($data['remarks']) : '';
    $amount = isset($data['amount']) ? floatval($data['amount']) : 0;
    $category_id = isset($data['category_id']) && $data['category_id'] !== '' ? intval($data['category_id']) : null;
    $is_recurring = isset($data['is_recurring']) ? intval($data['is_recurring']) : 0;
}

if (empty($expense_date) || empty($party_name) || empty($payment_mode) || empty($payment_reason) || $amount <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please fill out all required fields: expense date, party name, payment mode, payment reason, and a valid amount."
    ]);
    exit();
}

$receipt_path = null;

// Handle Secure File Upload
if (isset($_FILES['receipt']) && $_FILES['receipt']['error'] === UPLOAD_ERR_OK) {
    $fileTmpPath = $_FILES['receipt']['tmp_name'];
    $fileName = $_FILES['receipt']['name'];
    $fileSize = $_FILES['receipt']['size'];
    $fileType = $_FILES['receipt']['type'];
    
    $fileNameCmps = explode(".", $fileName);
    $fileExtension = strtolower(end($fileNameCmps));
    
    // Sanitize file name
    $newFileName = md5(time() . $fileName) . '.' . $fileExtension;
    
    // Allowed extensions
    $allowedExtensions = ['jpg', 'jpeg', 'png', 'pdf'];
    
    if (in_array($fileExtension, $allowedExtensions)) {
        // Directory path
        $uploadFileDir = __DIR__ . '/../../uploads/';
        if (!is_dir($uploadFileDir)) {
            mkdir($uploadFileDir, 0755, true);
        }
        $dest_path = $uploadFileDir . $newFileName;
        
        if (move_uploaded_file($fileTmpPath, $dest_path)) {
            $receipt_path = 'uploads/' . $newFileName;
        }
    }
}

try {
    $db->beginTransaction();
    
    // Insert Expense record
    $query = "INSERT INTO expenses (user_id, expense_date, party_name, payment_mode, payment_reason, remarks, amount, category_id, receipt_path, is_recurring) 
              VALUES (:user_id, :expense_date, :party_name, :payment_mode, :payment_reason, :remarks, :amount, :category_id, :receipt_path, :is_recurring)";
    
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':user_id' => $user_id,
        ':expense_date' => $expense_date,
        ':party_name' => $party_name,
        ':payment_mode' => $payment_mode,
        ':payment_reason' => $payment_reason,
        ':remarks' => $remarks,
        ':amount' => $amount,
        ':category_id' => $category_id,
        ':receipt_path' => $receipt_path,
        ':is_recurring' => $is_recurring
    ]);
    
    // Check Budget threshold for category
    $budget_warning = false;
    if ($category_id) {
        $month = intval(date('m', strtotime($expense_date)));
        $year = intval(date('Y', strtotime($expense_date)));
        
        // Fetch budget amount
        $budget_q = "SELECT amount FROM budgets WHERE user_id = :user_id AND category_id = :category_id AND month = :month AND year = :year LIMIT 1";
        $budget_stmt = $db->prepare($budget_q);
        $budget_stmt->execute([
            ':user_id' => $user_id,
            ':category_id' => $category_id,
            ':month' => $month,
            ':year' => $year
        ]);
        
        if ($budget_stmt->rowCount() === 1) {
            $budget = $budget_stmt->fetch();
            $budget_limit = floatval($budget['amount']);
            
            // Calculate current month's expenses for this category
            $sum_q = "SELECT SUM(amount) as total FROM expenses 
                      WHERE user_id = :user_id AND category_id = :category_id 
                      AND MONTH(expense_date) = :month AND YEAR(expense_date) = :year";
            $sum_stmt = $db->prepare($sum_q);
            $sum_stmt->execute([
                ':user_id' => $user_id,
                ':category_id' => $category_id,
                ':month' => $month,
                ':year' => $year
            ]);
            $sum_res = $sum_stmt->fetch();
            $current_spending = floatval($sum_res['total']);
            
            if ($current_spending > $budget_limit) {
                $budget_warning = true;
                
                // Add Budget notification
                $notif_title = "Budget Exceeded Alert";
                $notif_msg = "Your spending in category " . ($category_id == 6 ? 'Food' : 'Category') . " has reached $" . number_format($current_spending, 2) . ", exceeding your set budget limit of $" . number_format($budget_limit, 2) . "!";
                
                $notif_q = "INSERT INTO notifications (user_id, type, title, message) VALUES (:user_id, 'budget_alert', :title, :message)";
                $notif_stmt = $db->prepare($notif_q);
                $notif_stmt->execute([
                    ':user_id' => $user_id,
                    ':title' => $notif_title,
                    ':message' => $notif_msg
                ]);
            }
        }
    }
    
    // Log Activity
    $log_query = "INSERT INTO activity_logs (user_id, action, details, ip_address) 
                  VALUES (:user_id, 'Add Expense', 'Added expense: " . $party_name . " ($" . $amount . ")', :ip)";
    $log_stmt = $db->prepare($log_query);
    $log_stmt->execute([
        ':user_id' => $user_id,
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();

    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "Expense added successfully" . ($budget_warning ? ". Note: Monthly Category Budget Exceeded!" : ""),
        "budget_exceeded" => $budget_warning
    ]);
} catch (PDOException $e) {
    $db->rollBack();
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to add expense: " . $e->getMessage()
    ]);
}
?>
