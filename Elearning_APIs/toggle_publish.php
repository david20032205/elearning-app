<?php
require_once "functions.php";
set_api_headers();

$input = get_json_input();
require_fields($input, ['user_id', 'course_id']);   // 'publish' can be 0, so it is checked separately

$user_id   = (int)$input['user_id'];
$course_id = (int)$input['course_id'];
$publish   = !empty($input['publish']) ? 1 : 0;

$conn = get_db_connection();
require_instructor($conn, $user_id);
require_course_owner($conn, $user_id, $course_id);

if ($publish === 1 && count_course_lessons($conn, $course_id) === 0) {
    $conn->close();
    send_error("Add at least one lesson before publishing", 400);
}

$stmt = $conn->prepare("UPDATE courses SET is_published = ? WHERE course_id = ?");
$stmt->bind_param("ii", $publish, $course_id);
$stmt->execute();
$stmt->close();
$conn->close();

send_success(["is_published" => $publish], $publish ? "Course published" : "Course moved back to draft");