<?php
require_once "functions.php";

set_api_headers();

// We use GET for this request, e.g., check_enrollment.php?user_id=1&course_id=2
$user_id   = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;
$course_id = isset($_GET['course_id']) ? (int)$_GET['course_id'] : 0;

if ($user_id === 0 || $course_id === 0) {
    send_error("User ID and Course ID are required", 400);
}

$conn = get_db_connection();

$stmt = $conn->prepare("SELECT enrollment_id, completion_status, completion_percentage FROM enrollments WHERE student_id = ? AND course_id = ?");
$stmt->bind_param("ii", $user_id, $course_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $enrollment = $result->fetch_assoc();
    send_success(["is_enrolled" => true, "enrollment" => $enrollment]);
} else {
    send_success(["is_enrolled" => false]);
}

$stmt->close();
$conn->close();