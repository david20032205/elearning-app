<?php
require_once "functions.php";
set_api_headers();

$user_id   = isset($_GET['user_id'])   ? (int)$_GET['user_id']   : 0;
$course_id = isset($_GET['course_id']) ? (int)$_GET['course_id'] : 0;
if ($user_id === 0 || $course_id === 0) {
    send_error("User ID and Course ID are required", 400);
}

$conn = get_db_connection();
require_instructor($conn, $user_id);
require_course_owner($conn, $user_id, $course_id);
$course = get_instructor_course_detail($conn, $course_id);
$conn->close();

if (!$course) {
    send_error("Course not found", 404);
}
send_success(["course" => $course], "Course fetched");