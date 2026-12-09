<?php
require_once "functions.php";
set_api_headers();

$user_id = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
if ($user_id === 0) {
    send_error("User ID is required", 400);
}

$conn = get_db_connection();
require_instructor($conn, $user_id);
$courses = get_instructor_courses($conn, $user_id);
$conn->close();

send_success(["courses" => $courses], "Courses fetched");