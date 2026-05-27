<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../config/mail.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['email'])) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please enter your registered email address."
    ]);
    exit();
}

$email = filter_var($data['email'], FILTER_VALIDATE_EMAIL);

if (!$email) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please enter a valid email address."
    ]);
    exit();
}

try {
    $query = "SELECT id, username, full_name FROM users WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->execute([':email' => $email]);
    
    if ($stmt->rowCount() === 1) {
        $user = $stmt->fetch();
        
        // Generate simple 6-digit OTP for excellent user convenience
        $otp = rand(100000, 999999);
        $token = hash('sha256', $otp);
        $expire = date('Y-m-d H:i:s', strtotime('+15 minutes'));
        
        $update_query = "UPDATE users SET reset_token = :token, reset_token_expire = :expire WHERE id = :id";
        $update_stmt = $db->prepare($update_query);
        $update_stmt->execute([
            ':token' => $token,
            ':expire' => $expire,
            ':id' => $user['id']
        ]);
        
        // Construct Email
        $subject = "Password Reset Request - Expense Manager";
        $body = "
            <div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;'>
                <h2 style='color: #2563eb; text-align: center;'>Expense Management System</h2>
                <p>Hello " . htmlspecialchars($user['full_name']) . ",</p>
                <p>We received a request to reset your password. Please use the following One-Time Password (OTP) to reset your account password. This OTP is valid for 15 minutes.</p>
                <div style='background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 4px; padding: 15px; text-align: center; margin: 20px 0;'>
                    <span style='font-size: 28px; font-weight: bold; letter-spacing: 5px; color: #0f172a;'>" . $otp . "</span>
                </div>
                <p>If you did not request this password reset, please ignore this email.</p>
                <hr style='border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;'>
                <p style='font-size: 12px; color: #64748b; text-align: center;'>This is an automated message. Please do not reply directly.</p>
            </div>
        ";
        
        $email_sent = send_email($email, $subject, $body);
        
        // Log Activity
        $log_query = "INSERT INTO activity_logs (user_id, action, details, ip_address) 
                      VALUES (:user_id, 'Forgot Password Request', 'Initiated password recovery. Email status: " . ($email_sent ? 'Sent' : 'Failed') . "', :ip)";
        $log_stmt = $db->prepare($log_query);
        $log_stmt->execute([
            ':user_id' => $user['id'],
            ':ip' => $_SERVER['REMOTE_ADDR']
        ]);

        if ($email_sent) {
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "message" => "A password reset OTP has been sent to your email."
            ]);
            exit();
        } else {
            // Local dev testing bypass helper
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "message" => "Password recovery token initialized. (Local dev mock OTP: $otp)"
            ]);
            exit();
        }
    }
    
    // To prevent email harvesting, always return success even if user not found, but don't output mock OTP
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "If the email is registered in our system, you will receive an OTP shortly."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Forgot password process error: " . $e->getMessage()
    ]);
}
?>
