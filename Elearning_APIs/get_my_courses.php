<?php
require_once "functions.php";
set_api_headers();

$user_id = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
if ($user_id === 0) send_error("User ID is required", 400);

$conn = get_db_connection();
$courses = get_user_enrollments($conn, $user_id); // <--- Calls the function
$conn->close();

send_success(["courses" => $courses]);