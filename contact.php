<?php
// === contact.php - primește datele de la formular ===

header('Content-Type: application/json');

// acceptăm doar POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metoda nu este permisă']);
    exit;
}

// citim datele JSON trimise din JavaScript
$input = json_decode(file_get_contents('php://input'), true);

$nume = trim($input['nume'] ?? '');
$email = trim($input['email'] ?? '');
$mesaj = trim($input['mesaj'] ?? '');

// validare
if (empty($nume) || empty($email) || empty($mesaj)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Toate câmpurile sunt obligatorii']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email invalid']);
    exit;
}

// salvăm mesajul într-un fișier text (simplu, fără bază de date)
$linie = date('Y-m-d H:i:s') . " | $nume | $email | $mesaj" . PHP_EOL;
file_put_contents(__DIR__ . '/mesaje.txt', $linie, FILE_APPEND);

// răspuns de succes
echo json_encode([
    'success' => true,
    'message' => 'Mesajul a fost primit cu succes!'
]);
