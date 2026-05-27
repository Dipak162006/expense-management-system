<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

if (
    empty($data['email']) ||
    empty($data['otp']) ||
    empty($data['new_password'])
) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please provide email, OTP, and the new password."
    ]);
    exit();
}

$email = filter_var($data['email'], FILTER_VALIDATE_EMAIL);
$otp = trim($data['otp']);
$new_password = $data['new_password'];

if (!$email) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please provide a valid email address."
    ]);
    exit();
}

try {
    $hashed_otp = hash('sha256', $otp);
    
    // Check user with token and expiry
    $query = "SELECT id FROM users WHERE email = :email AND reset_token = :token AND reset_token_expire > NOW() LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':email' => $email,
        ':token' => $hashed_otp
    ]);
    
    if ($stmt->rowCount() === 1) {
        $user = $stmt->fetch();
        
        // Hash the new password using BCRYPT
        $new_hash = password_hash($new_password, PASSWORD_BCRYPT);
        
        // Update user record
        $update_query = "UPDATE users SET password = :password, reset_token = NULL, reset_token_expire = NULL WHERE id = :id";
        $update_stmt = $db->prepare($update_query);
        $update_stmt->execute([
            ':password' => $new_hash,
            ':id' => $user['id']
        ]);
        
        // Log Activity
        $log_query = "INSERT INTO activity_logs (user_id, action, details, ip_address) 
                      VALUES (:user_id, 'Password Reset', 'Password successfully reset via recovery OTP', :ip)";
        $log_stmt = $db->prepare($log_query);
        $log_stmt->execute([
            ':user_id' => $user['id'],
            ':ip' => $_SERVER['REMOTE_ADDR']
        ]);

        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "message" => "Your password has been successfully reset. You can now log in."
        ]);
        exit();
    }
    
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Invalid OTP or OTP has expired. Please initiate password recovery again."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Password reset execution error: " . $e->getMessage()
    ]);
}
?>
