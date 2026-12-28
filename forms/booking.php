<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function rejectBooking(string $message, int $code = 422): void {
    http_response_code($code);
    echo json_encode(['sent' => false, 'error' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    rejectBooking('Please use the booking form.', 405);
}
if (!empty($_POST['website']) || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    rejectBooking('Please use the ACOS booking page.', 403);
}

function field(string $key, int $limit): string {
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || strlen($value) > $limit || strpos($value, "\0") !== false) {
        rejectBooking('Please check your booking details.');
    }
    return trim($value);
}

$name = field('guest', 320);
$phone = field('phone', 25);
$email = field('email', 120);
$package = field('package', 80);
$guests = filter_var(field('guests', 9), FILTER_VALIDATE_INT);
$notes = field('notes', 1200);
$arrival = field('date', 10) . ' ' . field('time', 5);
$zone = new DateTimeZone('Africa/Johannesburg');
$when = DateTimeImmutable::createFromFormat('!Y-m-d H:i', $arrival, $zone);
if (!$when || $when->format('Y-m-d H:i') !== $arrival || $when <= new DateTimeImmutable('now', $zone)) {
    rejectBooking('Choose a future date and time in South Africa.');
}
if ($name === '' || preg_match('/[\r\n]/', $name . $email . $package)
    || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || !preg_match('/^\+?[0-9 ()-]+$/D', $phone)
    || !preg_match('/^[0-9]{7,15}$/', preg_replace('/\D/', '', $phone))
    || $guests < 1 || $package === '') {
    rejectBooking('Please check your contact details, package and guest count.');
}

$recipient = 'info@acos014.co.za';
$body = implode("\r\n", [
    "Name: $name", "Phone: $phone", "Email: $email",
    "Arrival: $arrival SAST", "Guests: $guests", "Package requested: $package",
    "Special requests: $notes"
]);
$headers = [
    'From' => "ACOS Bookings <$recipient>",
    'Reply-To' => $email,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64'
];
if (!function_exists('mail') || !@mail($recipient, 'Table booking request', chunk_split(base64_encode($body)), $headers)) {
    rejectBooking('Email service unavailable. Please email ACOS directly.', 503);
}
echo json_encode(['sent' => true]);
