<?php
require_once "functions.php";
set_api_headers();

$input = get_json_input();
require_fields($input, ['user_id', 'module_id']);

$user_id   = (int)$input['user_id'];
$module_id = (int)$input['module_id'];

$conn = get_db_connection();
require_instructor($conn, $user_id);
require_module_owner($conn, $user_id, $module_id);

try {
    $stmt = $conn->prepare("DELETE FROM lessons WHERE module_id = ?");
    $stmt->bind_param("i", $module_id);
    $stmt->execute();
    $stmt->close();

    $stmt = $conn->prepare("DELETE FROM course_modules WHERE module_id = ?");
    $stmt->bind_param("i", $module_id);
    $stmt->execute();
    $stmt->close();
} catch (Throwable $e) {
    $conn->close();
    send_error("This module has lessons with student progress and cannot be deleted", 409);
}
$conn->close();

send_success([], "Module deleted");