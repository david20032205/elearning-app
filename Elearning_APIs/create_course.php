<?php
require_once "functions.php";
set_api_headers();

$input = get_json_input();
require_fields($input, ['user_id', 'title', 'category', 'skill_level']);

$user_id     = (int)$input['user_id'];
$title       = trim($input['title']);
$description = trim($input['description'] ?? '');
$category    = trim($input['category']);
$skill_level = $input['skill_level'];
$price       = isset($input['price']) ? (float)$input['price'] : 0.0;
$thumbnail   = !empty($input['thumbnail_url']) ? trim($input['thumbnail_url']) : null;

if (!in_array($skill_level, ['beginner', 'intermediate', 'advanced'], true)) {
    send_error("Invalid skill level", 400);
}
if ($price < 0) {
    send_error("Price cannot be negative", 400);
}

$conn = get_db_connection();
require_instructor($conn, $user_id);
$course_id = create_course($conn, $user_id, $title, $description, $category, $skill_level, $price, $thumbnail);
$conn->close();

send_success(["course_id" => $course_id], "Course created as a draft");