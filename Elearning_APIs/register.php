<?php
require_once "functions.php";

set_api_headers();

$input = get_json_input();

require_fields($input, ['username', 'full_name', 'email', 'password']);

$username  = trim($input['username']);
$full_name = trim($input['full_name']);
$email     = trim($input['email']);
$password  = $input['password'];

validate_username($username);
validate_email($email);
validate_password($password);

$conn = get_db_connection();

if (email_exists($conn, $email)) {
    $conn->close();
    send_error("Email already registered", 409);
}

if (username_exists($conn, $username)) {
    $conn->close();
    send_error("Username already taken", 409);
}

$user = create_user($conn, $username, $email, $password, $full_name);

$conn->close();

send_success(["user" => $user], "Registration successful");