<?php

header('Content-Type: application/json; charset=utf-8');

/*
|--------------------------------------------------------------------------
| Configuration
|--------------------------------------------------------------------------
*/

$hubspotServiceKey = getenv('HUBSPOT_SERVICE_KEY');

$config = require '/home/sunglacw/sunglobal-config.php';

if (!empty($config['hubspot_service_key'])) {
    $hubspotServiceKey = $config['hubspot_service_key'];
}

$hubspotInterestProperty = 'sun_global_interest';
$hubspotMessageProperty  = 'sun_global_enquiry';
$hubspotConsentProperty  = 'sun_global_consent';

/*
| CHANGE 1: the debug log now lives OUTSIDE the public web folder.
| Create this folder once on the server: /home/sunglacw/logs
*/
$debugLogFile = '/home/sunglacw/logs/hubspot-debug.log';

/*
|--------------------------------------------------------------------------
| Helper: JSON response
|--------------------------------------------------------------------------
*/

function respond(int $statusCode, bool $success, string $message): void
{
    http_response_code($statusCode);

    echo json_encode([
        'success' => $success,
        'message' => $message
    ]);

    exit;
}

/*
|--------------------------------------------------------------------------
| Helper: read a posted value safely
|--------------------------------------------------------------------------
| CHANGE 2: if a bot posts an array (for example name[]=x), the old
| trim($_POST['name']) crashed with a PHP error and returned an HTML page
| instead of JSON. This returns '' for anything that is not plain text,
| and caps the length.
*/

function post_text(string $key, int $maxLength): string
{
    $value = $_POST[$key] ?? '';

    if (!is_string($value)) {
        return '';
    }

    $value = trim($value);

    return function_exists('mb_substr')
        ? mb_substr($value, 0, $maxLength)
        : substr($value, 0, $maxLength);
}

/*
|--------------------------------------------------------------------------
| Basic request validation
|--------------------------------------------------------------------------
*/

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, false, 'Method not allowed.');
}

/*
|--------------------------------------------------------------------------
| Environment validation
|--------------------------------------------------------------------------
*/

if (!$hubspotServiceKey) {
    error_log(
        'Sun Global form error: HUBSPOT_SERVICE_KEY is not configured.'
    );

    respond(
        500,
        false,
        'The form is currently unavailable. Please contact us directly.'
    );
}

/*
|--------------------------------------------------------------------------
| Honeypot spam protection
|--------------------------------------------------------------------------
*/

$honeypot = post_text('website', 200);

if ($honeypot !== '') {
    respond(400, false, 'Unable to process your request.');
}

/*
|--------------------------------------------------------------------------
| Get form values
|--------------------------------------------------------------------------
*/

$name     = post_text('name', 120);
$email    = post_text('email', 254);
$phone    = post_text('phone', 30);
$interest = post_text('interest', 80);
$message  = post_text('message', 2000);
$consent  = post_text('consent', 10);

/*
|--------------------------------------------------------------------------
| Validate required fields
|--------------------------------------------------------------------------
*/

if ($name === '') {
    respond(422, false, 'Please enter your full name.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(422, false, 'Please enter a valid email address.');
}

if ($phone === '') {
    respond(422, false, 'Please enter your phone number.');
}

$allowedInterests = [
    'Protection & Insurance',
    'Investments',
    'Retirement Planning',
    'Structured Investments',
    'Portfolio Review',
    'General Enquiry'
];

if (!in_array($interest, $allowedInterests, true)) {
    respond(422, false, 'Please select a valid enquiry type.');
}

if ($consent !== 'yes') {
    respond(422, false, 'Please confirm that you agree to be contacted.');
}

/*
|--------------------------------------------------------------------------
| Split name
|--------------------------------------------------------------------------
*/

$nameParts = preg_split('/\s+/', $name);

$firstName = $nameParts[0] ?? '';

$lastName = '';

if (count($nameParts) > 1) {
    $lastName = implode(' ', array_slice($nameParts, 1));
}

/*
|--------------------------------------------------------------------------
| HubSpot contact properties
| (unchanged)
|--------------------------------------------------------------------------
*/

$properties = [
    'firstname' => $firstName,
    'lastname' => $lastName,
    'email' => $email,
    'phone' => $phone,

    $hubspotInterestProperty => $interest,
    $hubspotMessageProperty => $message,
    $hubspotConsentProperty => 'yes'
];

/*
|--------------------------------------------------------------------------
| HubSpot API request
| (unchanged)
|--------------------------------------------------------------------------
*/

$requestBody = [
    'inputs' => [
        [
            'properties' => $properties,
            'id' => $email,
            'idProperty' => 'email'
        ]
    ]
];

$ch = curl_init(
    'https://api.hubapi.com/crm/v3/objects/contacts/batch/upsert'
);

curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,

    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . $hubspotServiceKey,
        'Content-Type: application/json',
        'Accept: application/json'
    ],

    CURLOPT_POSTFIELDS => json_encode($requestBody),

    CURLOPT_TIMEOUT => 15,
    CURLOPT_CONNECTTIMEOUT => 10
]);

$response = curl_exec($ch);

$curlError = curl_error($ch);

$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

curl_close($ch);

/*
|--------------------------------------------------------------------------
| Handle connection errors
|--------------------------------------------------------------------------
| CHANGE 1 (continued): writes to the private log folder. The "@" stops a
| missing folder from printing a warning into the JSON reply.
*/

if ($response === false) {

    $debugMessage =
        '[' . date('Y-m-d H:i:s') . '] ' .
        'HubSpot connection error' . PHP_EOL .
        'cURL error: ' . $curlError . PHP_EOL .
        str_repeat('-', 80) . PHP_EOL;

    @file_put_contents(
        $debugLogFile,
        $debugMessage,
        FILE_APPEND | LOCK_EX
    );

    respond(
        500,
        false,
        'We could not connect to our enquiry system. Please try again.'
    );
}

/*
|--------------------------------------------------------------------------
| Handle HubSpot API errors
|--------------------------------------------------------------------------
| CHANGE 1 (continued): private log folder, and only the first 500
| characters of HubSpot's reply are kept, since it can echo visitor details.
*/

if ($httpCode < 200 || $httpCode >= 300) {

    $debugMessage =
        '[' . date('Y-m-d H:i:s') . '] ' .
        'HubSpot HTTP ' . $httpCode . PHP_EOL .
        'Response: ' . substr((string) $response, 0, 500) . PHP_EOL .
        'cURL error: ' . $curlError . PHP_EOL .
        str_repeat('-', 80) . PHP_EOL;

    @file_put_contents(
        $debugLogFile,
        $debugMessage,
        FILE_APPEND | LOCK_EX
    );

    respond(
        500,
        false,
        'We could not submit your enquiry. Please try again.'
    );
}

/*
|--------------------------------------------------------------------------
| Success
|--------------------------------------------------------------------------
*/

respond(
    200,
    true,
    'Your consultation request has been received.'
);