<?php
// auth.php - Middleware to authenticate users using JWT

require_once __DIR__ . '/../config/jwt.php';

function authenticate() {
    $authHeader = '';
    
    // 1. Direct standard Server checks
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    }
    
    // 2. Custom X-Authorization header check
    if (empty($authHeader) && isset($_SERVER['HTTP_X_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_X_AUTHORIZATION'];
    }
    
    // 3. Fallback header scanning if function exists
    if (empty($authHeader) && function_exists('getallheaders')) {
        $all_headers = getallheaders();
        if ($all_headers) {
            foreach ($all_headers as $key => $value) {
                if (strcasecmp($key, 'Authorization') === 0 || strcasecmp($key, 'X-Authorization') === 0) {
                    $authHeader = $value;
                    break;
                }
            }
        }
    }
    
    $jwtToken = '';
    
    if (!empty($authHeader)) {
        $tokenParts = explode(" ", $authHeader);
        if (count($tokenParts) === 2 && strcasecmp($tokenParts[0], 'Bearer') === 0) {
            $jwtToken = $tokenParts[1];
        } else {
            $jwtToken = $authHeader;
        }
    }
    
    // 4. Fallback checking for GET / POST parameter
    if (empty($jwtToken)) {
        if (isset($_GET['token'])) {
            $jwtToken = $_GET['token'];
        } else {
            $rawInput = json_decode(file_get_contents("php://input"), true);
            if (isset($rawInput['token'])) {
                $jwtToken = $rawInput['token'];
            }
        }
    }
    
    if (empty($jwtToken)) {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Access denied. Token missing."
        ]);
        exit();
    }
    
    $decoded = JWT::decode($jwtToken);
    
    if (!$decoded) {
        http_response_code(401);
        echo json_encode([
            "status" => "error",
            "message" => "Access denied. Token is invalid or expired."
        ]);
        exit();
    }
    
    // Return the user data (id, username)
    return $decoded;
}
?>
