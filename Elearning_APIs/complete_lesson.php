<?php
require_once "functions.php";
set_api_headers();

$input = get_json_input();
require_fields($input, ['user_id', 'course_id', 'lesson_id']);

$user_id   = (int)$input['user_id'];
$course_id = (int)$input['course_id'];
$lesson_id = (int)$input['lesson_id'];

$conn = get_db_connection();
$new_percentage = calculate_course_progress($conn, $user_id, $course_id, $lesson_id);
$conn->close();

send_success(["completion_percentage" => $new_percentage], "Lesson marked as complete");