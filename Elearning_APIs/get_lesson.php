<?php
require_once "functions.php";
set_api_headers();

$lesson_id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($lesson_id === 0) {
    send_error("Lesson ID is required", 400);
}

$conn = get_db_connection();
$lesson = get_lesson_details($conn, $lesson_id);
$conn->close();

if (!$lesson) {
    send_error("Lesson not found", 404);
}

send_success(["lesson" => $lesson], "Lesson fetched");