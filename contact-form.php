<?php
// Prevent direct access
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: /');
    exit;
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
require 'PHPMailer/src/Exception.php';
require 'PHPMailer/src/PHPMailer.php';
require 'PHPMailer/src/SMTP.php';

header('Content-Type: application/json');

function respond($status, $ok, $message) {
    http_response_code($status);
    echo json_encode(['ok' => $ok, 'message' => $message]);
    exit;
}

$name    = trim($_POST['name'] ?? '');
$email   = trim($_POST['email'] ?? '');
$message = trim($_POST['message'] ?? '');

if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, false, 'Please fill in your name, a valid email address and a message.');
}

$mail = new PHPMailer(true);

try {
    // GoDaddy's local SMTP relay
    $mail->isSMTP();
    $mail->Host = 'localhost';
    $mail->SMTPAuth = false;
    $mail->SMTPAutoTLS = false;
    $mail->Port = 25;
    $mail->CharSet = 'UTF-8';

    $mail->setFrom('hello@darynhigginson.com', 'Website Contact Form');
    $mail->addReplyTo($email, $name);
    $mail->addAddress('hello@darynhigginson.com');
    $mail->addAddress('dazgraphic@gmail.com');

    $mail->Subject = 'New Contact Form Submission from ' . $name;
    $mail->Body  = "Name: {$name}\n";
    $mail->Body .= "Email: {$email}\n\n";
    $mail->Body .= "Message:\n{$message}";

    $mail->send();
    respond(200, true, 'Message sent successfully!');

} catch (Exception $e) {
    // Written to the server's error_log so failures can be diagnosed
    error_log('Contact form mail failed: ' . $mail->ErrorInfo);
    respond(500, false, 'Mail could not be sent.');
}
