<?php
require_once "functions.php";
set_api_headers();

$input = get_json_input();
require_fields($input, ['user_id', 'lesson_id']);

$user_id   = (int)$input['user_id'];
$lesson_id = (int)$input['lesson_id'];

$conn = get_db_connection();
require_instructor($conn, $user_id);

// Make sure the lesson sits inside a module of a course this instructor owns
$stmt = $conn->prepare("
    SELECT l.lesson_id FROM lessons l
    JOIN course_modules m ON l.module_id = m.module_id
    JOIN courses c ON c.course_id = m.course_id
    WHERE l.lesson_id = ? AND c.instructor_id = ?
");
$stmt->bind_param("ii", $lesson_id, $user_id);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows === 0) {
    $stmt->close();
    $conn->close();
    send_error("Lesson not found or not yours", 403);
}
$stmt->close();

try {
    $stmt = $conn->prepare("DELETE FROM lessons WHERE lesson_id = ?");
    $stmt->bind_param("i", $lesson_id);
    $stmt->execute();
    $stmt->close();
} catch (Throwable $e) {
    $conn->close();
    send_error("This lesson already has student progress and cannot be deleted", 409);
}
$conn->close();

send_success([], "Lesson deleted");