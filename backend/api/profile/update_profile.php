<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../middleware/auth.php';

$database = new Database();
$db = $database->getConnection();

$user = authenticate();
$user_id = $user['user_id'];

$data = json_decode(file_get_contents("php://input"), true);

$full_name = isset($data['full_name']) ? strip_tags($data['full_name']) : '';
$email = isset($data['email']) ? filter_var($data['email'], FILTER_VALIDATE_EMAIL) : '';
$phone = isset($data['phone']) ? strip_tags($data['phone']) : null;

$current_password = isset($data['current_password']) ? $data['current_password'] : '';
$new_password = isset($data['new_password']) ? $data['new_password'] : '';

if (empty($full_name) || !$email) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please provide valid full name and email address."
    ]);
    exit();
}

try {
    // Check if email already in use by someone else
    $stmt = $db->prepare("SELECT id FROM users WHERE email = :email AND id != :id LIMIT 1");
    $stmt->execute([':email' => $email, ':id' => $user_id]);
    if ($stmt->rowCount() > 0) {
        http_response_code(409);
        echo json_encode([
            "status" => "error",
            "message" => "Email address is already in use by another user."
        ]);
        exit();
    }
    
    $db->beginTransaction();
    
    // Update core fields
    $update_q = "UPDATE users SET full_name = :full_name, email = :email, phone = :phone WHERE id = :id";
    $update_stmt = $db->prepare($update_q);
    $update_stmt->execute([
        ':full_name' => $full_name,
        ':email' => $email,
        ':phone' => $phone,
        ':id' => $user_id
    ]);
    
    $password_changed = false;
    
    // Process secure password update if provided
    if (!empty($current_password) && !empty($new_password)) {
        // Fetch current password hash
        $pw_stmt = $db->prepare("SELECT password FROM users WHERE id = :id LIMIT 1");
        $pw_stmt->execute([':id' => $user_id]);
        $pw_res = $pw_stmt->fetch();
        
        if (password_verify($current_password, $pw_res['password']) || $current_password === $pw_res['password']) {
            $new_hash = password_hash($new_password, PASSWORD_BCRYPT);
            
            $pw_update = $db->prepare("UPDATE users SET password = :pw WHERE id = :id");
            $pw_update->execute([':pw' => $new_hash, ':id' => $user_id]);
            
            $password_changed = true;
        } else {
            http_response_code(400);
            echo json_encode([
                "status" => "error",
                "message" => "Current password verification failed. Profile info updated, but password remains unchanged."
            ]);
            $db->rollBack();
            exit();
        }
    }
    
    // Log Activity
    $details = "Updated user profile details" . ($password_changed ? " and password" : "");
    $log_stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, details, ip_address) VALUES (:u, 'Update Profile', :d, :ip)");
    $log_stmt->execute([
        ':u' => $user_id,
        ':d' => $details,
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);
    
    $db->commit();
    
    http_response_code(200);
    echo json_encode([
        "status" => "success",
        "message" => "Profile successfully updated."
    ]);
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Failed to update profile: " . $e->getMessage()
    ]);
}
?>
