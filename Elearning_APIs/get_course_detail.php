<?php
require_once "functions.php";
set_api_headers();

$course_id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($course_id === 0) {
    send_error("Course ID is required", 400);
}

$conn = get_db_connection();
$course = get_course_details($conn, $course_id);
$conn->close();

if (!$course) {
    send_error("Course not found or is not published", 404);
}

send_success(["course" => $course], "Course details fetched");