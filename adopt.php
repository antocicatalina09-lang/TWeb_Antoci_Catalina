<?php
/**
 * Happy Paws — php/adopt.php
 * Handles adoption request form submissions from the modal.
 * Returns JSON response.
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metodă nepermisă.']);
    exit;
}

// ── Sanitize & validate ───────────────────────────────────────────
$name   = trim(strip_tags($_POST['name']   ?? ''));
$email  = trim(strip_tags($_POST['email']  ?? ''));
$phone  = trim(strip_tags($_POST['phone']  ?? ''));
$animal = trim(strip_tags($_POST['animal'] ?? ''));

$errors = [];

if (strlen($name) < 2) {
    $errors[] = 'Numele nu este valid.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Email-ul nu este valid.';
}
if (!preg_match('/^[\d\s\+\-\(\)]{7,20}$/', $phone)) {
    $errors[] = 'Numărul de telefon nu este valid.';
}
if (empty($animal)) {
    $errors[] = 'Animăluțul nu a fost specificat.';
}

if (!empty($errors)) {
    echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    exit;
}

// ── Rate limiting ─────────────────────────────────────────────────
$ip        = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$limitFile = sys_get_temp_dir() . '/happypaws_adopt_' . md5($ip) . '.json';
$now       = time();

$rl = file_exists($limitFile) ? json_decode(file_get_contents($limitFile), true) : ['count' => 0, 'reset' => $now + 86400];

if ($now > $rl['reset']) {
    $rl = ['count' => 0, 'reset' => $now + 86400];
}

if ($rl['count'] >= 5) {
    echo json_encode(['success' => false, 'message' => 'Prea multe cereri. Încearcă mâine.']);
    exit;
}

$rl['count']++;
file_put_contents($limitFile, json_encode($rl));

// ── Log adoption request ──────────────────────────────────────────
$logDir  = __DIR__ . '/logs';
$logFile = $logDir . '/adoption_requests.log';
if (!is_dir($logDir)) {
    @mkdir($logDir, 0755, true);
}
$logEntry = sprintf(
    "[%s] %s | %s | %s | Animal: %s\n",
    date('d.m.Y H:i:s'), $name, $email, $phone, $animal
);
@file_put_contents($logFile, $logEntry, FILE_APPEND | LOCK_EX);

// ── Notify shelter ────────────────────────────────────────────────
$to      = 'antoci.catalina09@gmail.com';   
$subject = "Cerere de adopție: {$animal} — de la {$name}";

$body  = "Cerere nouă de adopție Happy Paws!\n\n";
$body .= "Animal solicitat: {$animal}\n\n";
$body .= "Date solicitant:\n";
$body .= "  Nume:     {$name}\n";
$body .= "  Email:    {$email}\n";
$body .= "  Telefon:  {$phone}\n\n";
$body .= "---\nTrimis la: " . date('d.m.Y H:i:s') . "\nIP: {$ip}";

$headers  = "From: no-reply@happypaws.ro\r\n";
$headers .= "Reply-To: {$email}\r\n";

@mail($to, $subject, $body, $headers);

// ── Auto-reply to adopter ─────────────────────────────────────────
$replySubject = "Cererea ta de adopție — {$animal} 🐾 Happy Paws";
$replyBody    = "Bună, {$name}!\n\n";
$replyBody   .= "Am primit cererea ta de adopție pentru «{$animal}».\n\n";
$replyBody   .= "Un membru al echipei noastre te va contacta la numărul {$phone} ";
$replyBody   .= "sau pe email în cel mai scurt timp pentru a stabili un interviu de adopție.\n\n";
$replyBody   .= "Îți mulțumim că dorești să oferi un cămin iubitor unui animăluț! 🐾\n\n";
$replyBody   .= "Cu drag,\nEchipa Happy Paws\nhttps://happypaws.ro";

$replyHeaders  = "From: Happy Paws <antoci.catalina09@gmail.com>\r\n";
$replyHeaders .= "X-Mailer: PHP/" . phpversion();

@mail($email, $replySubject, $replyBody, $replyHeaders);

// ── Respond ───────────────────────────────────────────────────────
echo json_encode([
    'success' => true,
    'message' => 'Cererea ta de adopție a fost trimisă!'
]);
