<?php
require_once "functions.php";

set_api_headers();

$input = get_json_input();
require_fields($input, ['user_id', 'course_id']);

$user_id   = (int)$input['user_id'];
$course_id = (int)$input['course_id'];

$conn = get_db_connection();

// Check if already enrolled
$stmt = $conn->prepare("SELECT enrollment_id FROM enrollments WHERE student_id = ? AND course_id = ?");
$stmt->bind_param("ii", $user_id, $course_id);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    $stmt->close();
    $conn->close();
    // We send success=true because they are already enrolled, no need to show an error.
    send_success([], "You are already enrolled in this course");
}
$stmt->close();

// Insert enrollment
$stmt = $conn->prepare("INSERT INTO enrollments (student_id, course_id, completion_status) VALUES (?, ?, 'in_progress')");
$stmt->bind_param("ii", $user_id, $course_id);

if ($stmt->execute()) {
    send_success(["enrollment_id" => $stmt->insert_id], "Successfully enrolled!");
} else {
    send_error("Enrollment failed: " . $stmt->error, 500);
}

$stmt->close();
$conn->close();