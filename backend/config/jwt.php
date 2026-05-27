<?php
class JWT {
    private static $secret_key = "antigravity_expense_key_2026_secure"; // Fallback secret

    public static function getSecret() {
        return self::$secret_key;
    }

    public static function encode($payload, $key = null) {
        if (!$key) $key = self::getSecret();
        
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        
        $base64UrlHeader = self::base64UrlEncode($header);
        $base64UrlPayload = self::base64UrlEncode(json_encode($payload));
        
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $key, true);
        $base64UrlSignature = self::base64UrlEncode($signature);
        
        return $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;
    }

    public static function decode($jwt, $key = null) {
        if (!$key) $key = self::getSecret();
        
        $tokenParts = explode('.', $jwt);
        if (count($tokenParts) !== 3) {
            return false; // Invalid token format
        }
        
        $header = json_decode(self::base64UrlDecode($tokenParts[0]), true);
        $payload = json_decode(self::base64UrlDecode($tokenParts[1]), true);
        $signatureProvided = $tokenParts[2];
        
        // Verify expiry
        if (isset($payload['exp']) && (($payload['exp'] - time()) < 0)) {
            return false; // Token expired
        }
        
        // Re-calculate signature to verify
        $base64UrlHeader = $tokenParts[0];
        $base64UrlPayload = $tokenParts[1];
        $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $key, true);
        $base64UrlSignature = self::base64UrlEncode($signature);
        
        if (hash_equals($base64UrlSignature, $signatureProvided)) {
            return $payload;
        }
        
        return false; // Signature mismatch
    }

    private static function base64UrlEncode($data) {
        return str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($data));
    }

    private static function base64UrlDecode($data) {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $padlen = 4 - $remainder;
            $data .= str_repeat('=', $padlen);
        }
        return base64_decode(str_replace(['-', '_'], ['+', '/'], $data));
    }
}
?>
