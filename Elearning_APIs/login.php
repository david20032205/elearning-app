<?php
require_once "functions.php";

set_api_headers();

$input = get_json_input();

require_fields($input, ['email', 'password']);

$email    = trim($input['email']);
$password = $input['password'];

$conn = get_db_connection();

$user = find_user_by_email($conn, $email);

if (!$user || !verify_password($password, $user['password_hash'])) {
    $conn->close();
    send_error("Invalid email or password", 401);
}

update_last_login($conn, (int)$user['user_id']);
$conn->close();

unset($user['password_hash']);

send_success(["user" => $user], "Login successful");