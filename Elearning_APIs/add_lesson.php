<?php
require_once "functions.php";
set_api_headers();

$input = get_json_input();
require_fields($input, ['user_id', 'module_id', 'lesson_title', 'video_url']);

$user_id      = (int)$input['user_id'];
$module_id    = (int)$input['module_id'];
$lesson_title = trim($input['lesson_title']);
$description  = trim($input['lesson_description'] ?? '');
$video_url    = trim($input['video_url']);

if (!filter_var($video_url, FILTER_VALIDATE_URL)) {
    send_error("Video URL is not a valid link", 400);
}

$conn = get_db_connection();
require_instructor($conn, $user_id);
require_module_owner($conn, $user_id, $module_id);

$stmt = $conn->prepare("SELECT COALESCE(MAX(lesson_order), 0) + 1 AS next_order FROM lessons WHERE module_id = ?");
$stmt->bind_param("i", $module_id);
$stmt->execute();
$next_order = (int)$stmt->get_result()->fetch_assoc()['next_order'];
$stmt->close();

$stmt = $conn->prepare("INSERT INTO lessons (module_id, lesson_title, lesson_description, video_url, lesson_order) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("isssi", $module_id, $lesson_title, $description, $video_url, $next_order);
if (!$stmt->execute()) {
    send_error("Could not add lesson: " . $stmt->error, 500);
}
$lesson_id = $stmt->insert_id;
$stmt->close();
$conn->close();

send_success(["lesson_id" => $lesson_id], "Lesson added");