<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../config/jwt.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['username']) || empty($data['password'])) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please provide both username and password."
    ]);
    exit();
}

$username = strip_tags($data['username']);
$password = $data['password'];

try {
    $query = "SELECT * FROM users WHERE username = :username OR email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':username' => $username,
        ':email' => $username
    ]);
    
    if ($stmt->rowCount() === 1) {
        $user = $stmt->fetch();
        
        // Support legacy plain text password matching or secure hashed password
        $authenticated = false;
        if (password_verify($password, $user['password'])) {
            $authenticated = true;
        } else if ($password === $user['password']) {
            // Upgrade user password to hash
            $authenticated = true;
            $new_hash = password_hash($password, PASSWORD_BCRYPT);
            $update_stmt = $db->prepare("UPDATE users SET password = :password WHERE id = :id");
            $update_stmt->execute([':password' => $new_hash, ':id' => $user['id']]);
        }
        
        if ($authenticated) {
            // Generate JWT payload
            $issuedAt = time();
            $expirationTime = $issuedAt + (60 * 60 * 24); // 24 hours
            $payload = [
                'user_id' => $user['id'],
                'username' => $user['username'],
                'email' => $user['email'],
                'full_name' => $user['full_name'],
                'iat' => $issuedAt,
                'exp' => $expirationTime
            ];
            
            $jwt = JWT::encode($payload);
            
            // Log Activity
            $log_query = "INSERT INTO activity_logs (user_id, action, details, ip_address) 
                          VALUES (:user_id, 'Login', 'User successfully logged in via REST API', :ip)";
            $log_stmt = $db->prepare($log_query);
            $log_stmt->execute([
                ':user_id' => $user['id'],
                ':ip' => $_SERVER['REMOTE_ADDR']
            ]);

            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "message" => "Login successful!",
                "token" => $jwt,
                "user" => [
                    "id" => $user['id'],
                    "username" => $user['username'],
                    "email" => $user['email'],
                    "full_name" => $user['full_name'],
                    "phone" => $user['phone']
                ]
            ]);
            exit();
        }
    }
    
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "Invalid username/email or password."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Login execution error: " . $e->getMessage()
    ]);
}
?>
