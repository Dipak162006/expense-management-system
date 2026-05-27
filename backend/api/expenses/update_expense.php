<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

// Authenticate request
$user = authenticate();
$user_id = $user['user_id'];

$is_multipart = isset($_SERVER['CONTENT_TYPE']) && strpos($_SERVER['CONTENT_TYPE'], 'multipart/form-data') !== false;

if ($is_multipart) {
    $expense_id = isset($_POST['id']) ? intval($_POST['id']) : 0;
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
    $expense_id = isset($data['id']) ? intval($data['id']) : 0;
    $expense_date = isset($data['expense_date']) ? $data['expense_date'] : '';
    $party_name = isset($data['party_name']) ? strip_tags($data['party_name']) : '';
    $payment_mode = isset($data['payment_mode']) ? strip_tags($data['payment_mode']) : '';
    $payment_reason = isset($data['payment_reason']) ? strip_tags($data['payment_reason']) : '';
    $remarks = isset($data['remarks']) ? strip_tags($data['remarks']) : '';
    $amount = isset($data['amount']) ? floatval($data['amount']) : 0;
    $category_id = isset($data['category_id']) && $data['category_id'] !== '' ? intval($data['category_id']) : null;
    $is_recurring = isset($data['is_recurring']) ? intval($data['is_recurring']) : 0;
}

if ($expense_id <= 0 || empty($expense_date) || empty($party_name) || empty($payment_mode) || empty($payment_reason) || $amount <= 0) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please fill out all required fields: expense ID, date, party, payment mode, reason, and positive amount."
    ]);
    exit();
}

try {
    // Check expense ownership
    $check_q = "SELECT id, receipt_path FROM expenses WHERE id = :id AND user_id = :user_id LIMIT 1";
    $check_stmt = $db->prepare($check_q);
    $check_stmt->execute([':id' => $expense_id, ':user_id' => $user_id]);
    
    if ($check_stmt->rowCount() !== 1) {
        http_response_code(403);
        echo json_encode([
            "status" => "error",
            "message" => "Access Denied. Expense not found or you are not the owner."
        ]);
        exit();
    }
    
    $existing_expense = $check_stmt->fetch();
    $receipt_path = $existing_expense['receipt_path'];
    
    // Handle File Upload
    if (isset($_FILES['receipt']) && $_FILES['receipt']['error'] === UPLOAD_ERR_OK) {
        $fileTmpPath = $_FILES['receipt']['tmp_name'];
        $fileName = $_FILES['receipt']['name'];
        $fileNameCmps = explode(".", $fileName);
        $fileExtension = strtolower(end($fileNameCmps));
        $newFileName = md5(time() . $fileName) . '.' . $fileExtension;
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'pdf'];
        
        if (in_array($fileExtension, $allowedExtensions)) {
            $uploadFileDir = __DIR__ . '/../../uploads/';
            if (!is_dir($uploadFileDir)) {
                mkdir($uploadFileDir, 0755, true);
            }
            $dest_path = $uploadFileDir . $newFileName;
            if (move_uploaded_file($fileTmpPath, $dest_path)) {
                // Delete previous file if exists
                if ($receipt_path && file_exists(__DIR__ . '/../../' . $receipt_path)) {
                    @unlink(__DIR__ . '/../../' . $receipt_path);
                }
                $receipt_path = 'uploads/' . $newFileName;
            }
        }
    }
    
    $db->beginTransaction();
    
    // Update
    $update_q = "UPDATE expenses SET 
                    expense_date = :expense_date, 
                    party_name = :party_name, 
                    payment_mode = :payment_mode, 
                    payment_reason = :payment_reason, 
                    remarks = :remarks, 
                    amount = :amount, 
                    category_id = :category_id, 
                    receipt_path = :receipt_path, 
                    is_recurring = :is_recurring 
                 WHERE id = :id AND user_id = :user_id";
                 
    $stmt = $db->prepare($update_q);
    $stmt->execute([
        ':expense_date' => $expense_date,
        ':party_name' => $party_name,
        ':payment_mode' => $payment_mode,
        ':payment_reason' => $payment_reason,
        ':remarks' => $remarks,
        ':amount' => $amount,
        ':category_id' => $category_id,
        ':receipt_path' => $receipt_path,
        ':is_recurring' => $is_recurring,
        ':id' => $expense_id,
        ':user_id' => $user_id
    ]);
    
    // Log Activity
    $log_stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (:u, 'Update Expense', :d, :ip)");
    $log_stmt->execute([
        ':u' => $user_id,
        ':d' => "Updated expense ID " . $expense_id . " to " . $party_name . " ($" . $amount . ")",
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Expense updated successfully."
    ]);
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to update expense: " . $e->getMessage()
    ]);
}
?>
