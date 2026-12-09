<?php
require_once "functions.php";

set_api_headers();

$conn = get_db_connection();
$courses = get_all_published_courses($conn);
$conn->close();

send_success(["courses" => $courses], "Courses fetched successfully");