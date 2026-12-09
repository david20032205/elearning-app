<?php
require_once "functions.php";
set_api_headers();

$input = get_json_input();
require_fields($input, ['user_id', 'course_id', 'module_title']);

$user_id      = (int)$input['user_id'];
$course_id    = (int)$input['course_id'];
$module_title = trim($input['module_title']);

$conn = get_db_connection();
require_instructor($conn, $user_id);
require_course_owner($conn, $user_id, $course_id);

// Put the new module at the end
$stmt = $conn->prepare("SELECT COALESCE(MAX(module_order), 0) + 1 AS next_order FROM course_modules WHERE course_id = ?");
$stmt->bind_param("i", $course_id);
$stmt->execute();
$next_order = (int)$stmt->get_result()->fetch_assoc()['next_order'];
$stmt->close();

$stmt = $conn->prepare("INSERT INTO course_modules (course_id, module_title, module_order) VALUES (?, ?, ?)");
$stmt->bind_param("isi", $course_id, $module_title, $next_order);
if (!$stmt->execute()) {
    send_error("Could not add module: " . $stmt->error, 500);
}
$module_id = $stmt->insert_id;
$stmt->close();
$conn->close();

send_success(["module_id" => $module_id], "Module added");