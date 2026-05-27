<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/db.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);

if (
    empty($data['username']) ||
    empty($data['email']) ||
    empty($data['password']) ||
    empty($data['full_name'])
) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please provide all required fields: username, email, password, and full name."
    ]);
    exit();
}

$username = strip_tags($data['username']);
$email = filter_var($data['email'], FILTER_VALIDATE_EMAIL);
$password = $data['password'];
$full_name = strip_tags($data['full_name']);
$phone = isset($data['phone']) ? strip_tags($data['phone']) : null;

if (!$email) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please enter a valid email address."
    ]);
    exit();
}

try {
    // Check if username or email already exists
    $check_query = "SELECT id FROM users WHERE username = :username OR email = :email LIMIT 1";
    $stmt = $db->prepare($check_query);
    $stmt->execute([':username' => $username, ':email' => $email]);
    
    if ($stmt->rowCount() > 0) {
        http_response_code(409);
        echo json_encode([
            "status" => "error",
            "message" => "Username or email is already registered."
        ]);
        exit();
    }
    
    // Hash password using BCRYPT
    $hashed_password = password_hash($password, PASSWORD_BCRYPT);
    
    // Insert new user
    $insert_query = "INSERT INTO users (username, password, email, full_name, phone) 
                     VALUES (:username, :password, :email, :full_name, :phone)";
    $insert_stmt = $db->prepare($insert_query);
    
    $insert_stmt->execute([
        ':username' => $username,
        ':password' => $hashed_password,
        ':email' => $email,
        ':full_name' => $full_name,
        ':phone' => $phone
    ]);
    
    // Log Activity
    $user_id = $db->lastInsertId();
    $log_query = "INSERT INTO activity_logs (user_id, action, details, ip_address) 
                  VALUES (:user_id, 'Register', 'Registered new user account', :ip)";
    $log_stmt = $db->prepare($log_query);
    $log_stmt->execute([
        ':user_id' => $user_id,
        ':ip' => $_SERVER['REMOTE_ADDR']
    ]);

    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "User registered successfully! You can now log in."
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Registration failed: " . $e->getMessage()
    ]);
}
?>
