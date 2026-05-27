<?php
// backend/config/mail.php

function send_email($to, $subject, $body) {
    // Standard Mail configuration placeholders.
    // If PHPMailer is available (either in vendor/ or included directly), we would use it.
    // To make sure this runs out-of-the-box in local XAMPP/WAMP setups, we use standard PHP mail()
    // but structure it so PHPMailer can be swapped in instantly.
    
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= "From: <no-reply@expensemanager.com>" . "\r\n";
    
    // Attempt standard mail
    try {
        // Suppress warnings in case SMTP is not configured in local php.ini
        return @mail($to, $subject, $body, $headers);
    } catch (Exception $e) {
        // Log error and return false
        return false;
    }
}
?>
