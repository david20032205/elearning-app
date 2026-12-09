<?php

// ─────────────────────────────────────────────
// DATABASE
// ─────────────────────────────────────────────

function get_db_connection(): mysqli {
    $servername = "localhost";
    $username   = "root";
    $password   = "";
    $dbname     = "online_platform_db";

    $conn = new mysqli($servername, $username, $password, $dbname);

    if ($conn->connect_error) {
        send_error("Connection failed: " . $conn->connect_error, 500);
    }

    $conn->set_charset("utf8mb4");
    return $conn;
}

// ─────────────────────────────────────────────
// RESPONSES
// ─────────────────────────────────────────────

function send_json(array $data, int $status = 200): void {
    http_response_code($status);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode($data);
    exit;
}

function send_success(array $data = [], string $message = "Success"): void {
    send_json(array_merge([
        "success" => true,
        "message" => $message,
    ], $data));
}

function send_error(string $message, int $status = 400): void {
    send_json([
        "success" => false,
        "message" => $message,
    ], $status);
}

// ─────────────────────────────────────────────
// REQUEST INPUT
// ─────────────────────────────────────────────

function get_json_input(): array {
    $raw  = file_get_contents("php://input");
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function require_fields(array $data, array $fields): void {
    foreach ($fields as $field) {
        if (empty($data[$field])) {
            send_error("Field '$field' is required", 400);
        }
    }
}

// ─────────────────────────────────────────────
// VALIDATION
// ─────────────────────────────────────────────

function validate_email(string $email): void {
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        send_error("Invalid email format", 400);
    }
}

function validate_username(string $username): void {
    if (strlen($username) < 3) {
        send_error("Username must be at least 3 characters", 400);
    }
    if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
        send_error("Username can only contain letters, numbers, and underscores", 400);
    }
}

function validate_password(string $password): void {
    if (strlen($password) < 6) {
        send_error("Password must be at least 6 characters", 400);
    }
}

// ─────────────────────────────────────────────
// HEADERS / CORS
// ─────────────────────────────────────────────

function set_api_headers(): void {
    header("Content-Type: application/json; charset=UTF-8");
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type");

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

// ─────────────────────────────────────────────
// USER MODEL FUNCTIONS
// ─────────────────────────────────────────────

function find_user_by_email(mysqli $conn, string $email): ?array {
    $stmt = $conn->prepare(
        "SELECT user_id, username, email, password_hash, full_name, role, profile_pic
         FROM users WHERE email = ? AND is_active = 1"
    );
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    $user   = $result->num_rows > 0 ? $result->fetch_assoc() : null;
    $stmt->close();
    return $user;
}

function email_exists(mysqli $conn, string $email): bool {
    $stmt = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $stmt->store_result();
    $exists = $stmt->num_rows > 0;
    $stmt->close();
    return $exists;
}

function username_exists(mysqli $conn, string $username): bool {
    $stmt = $conn->prepare("SELECT user_id FROM users WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $stmt->store_result();
    $exists = $stmt->num_rows > 0;
    $stmt->close();
    return $exists;
}

function create_user(
    mysqli $conn,
    string $username,
    string $email,
    string $password,
    string $full_name,
    string $role = 'student'
): array {
    $password_hash = password_hash($password, PASSWORD_BCRYPT);

    $stmt = $conn->prepare(
        "INSERT INTO users (username, email, password_hash, full_name, role)
         VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->bind_param("sssss", $username, $email, $password_hash, $full_name, $role);

    if (!$stmt->execute()) {
        $error = $stmt->error;
        $stmt->close();
        send_error("Registration failed: $error", 500);
    }

    $user_id = $stmt->insert_id;
    $stmt->close();

    return [
        "user_id"   => $user_id,
        "username"  => $username,
        "email"     => $email,
        "full_name" => $full_name,
        "role"      => $role,
    ];
}

function update_last_login(mysqli $conn, int $user_id): void {
    $stmt = $conn->prepare("UPDATE users SET last_login = NOW() WHERE user_id = ?");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $stmt->close();
}

function verify_password(string $plain, string $hash): bool {
    return password_verify($plain, $hash);
}

// ─────────────────────────────────────────────
// COURSE MODEL FUNCTIONS
// ─────────────────────────────────────────────

function get_all_published_courses(mysqli $conn): array {
    $sql = "
        SELECT 
            c.course_id, 
            c.title, 
            c.description, 
            c.category, 
            c.skill_level, 
            c.price, 
            c.thumbnail_url, 
            u.full_name AS instructor_name
        FROM courses c
        JOIN users u ON c.instructor_id = u.user_id
        WHERE c.is_published = 1
        ORDER BY c.created_at DESC
    ";
    
    $result = $conn->query($sql);
    $courses = [];
    
    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            // Format price as a float and default image if null
            $row['price'] = (float)$row['price'];
            $row['thumbnail_url'] = $row['thumbnail_url'] ?? 'https://picsum.photos/400/250?random=' . $row['course_id'];
            $courses[] = $row;
        }
    }
    
    return $courses;
}

// ─────────────────────────────────────────────
// COURSE DETAIL FUNCTIONS
// ─────────────────────────────────────────────

function get_course_details(mysqli $conn, int $course_id): ?array {
    // 1. Get the course and instructor info
    $stmt = $conn->prepare("
        SELECT 
            c.course_id, c.title, c.description, c.category, c.skill_level, c.price, c.thumbnail_url,
            u.full_name AS instructor_name
        FROM courses c
        JOIN users u ON c.instructor_id = u.user_id
        WHERE c.course_id = ? AND c.is_published = 1
    ");
    $stmt->bind_param("i", $course_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        $stmt->close();
        return null;
    }
    
    $course = $result->fetch_assoc();
    $course['price'] = (float)$course['price'];
    $stmt->close();

    // 2. Get modules and lessons
    $course['modules'] = [];
    
    $stmt = $conn->prepare("SELECT module_id, module_title, module_order FROM course_modules WHERE course_id = ? ORDER BY module_order ASC");
    $stmt->bind_param("i", $course_id);
    $stmt->execute();
    $modules_result = $stmt->get_result();

    while ($module = $modules_result->fetch_assoc()) {
        // Get lessons for this module
        $lesson_stmt = $conn->prepare("
            SELECT lesson_id, lesson_title, lesson_description, video_url, video_duration, lesson_order
            FROM lessons
            WHERE module_id = ?
            ORDER BY lesson_order ASC
        ");
        $lesson_stmt->bind_param("i", $module['module_id']);
        $lesson_stmt->execute();
        $lessons_result = $lesson_stmt->get_result();
        
        $module['lessons'] = [];
        while ($lesson = $lessons_result->fetch_assoc()) {
            $module['lessons'][] = $lesson;
        }
        $lesson_stmt->close();

        $course['modules'][] = $module;
    }
    $stmt->close();

    return $course;
}

// ─────────────────────────────────────────────
// USER ENROLLMENT FUNCTIONS
// ─────────────────────────────────────────────

function get_user_enrollments(mysqli $conn, int $user_id): array {
    $stmt = $conn->prepare("
        SELECT 
            c.course_id, 
            c.title, 
            c.thumbnail_url, 
            c.skill_level,
            e.completion_percentage,
            u.full_name AS instructor_name
        FROM enrollments e
        JOIN courses c ON e.course_id = c.course_id
        JOIN users u ON c.instructor_id = u.user_id
        WHERE e.student_id = ? AND c.is_published = 1
        ORDER BY e.enrollment_date DESC
    ");
    
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $courses = [];
    while ($row = $result->fetch_assoc()) {
        // Fallback image if none exists
        $row['thumbnail_url'] = $row['thumbnail_url'] ?? 'https://picsum.photos/400/250?random=' . $row['course_id'];
        $courses[] = $row;
    }
    
    $stmt->close();
    
    return $courses;
}

// ─────────────────────────────────────────────
// LESSON & PROGRESS FUNCTIONS
// ─────────────────────────────────────────────

function get_lesson_details(mysqli $conn, int $lesson_id): ?array {
    $stmt = $conn->prepare("
        SELECT lesson_id, module_id, lesson_title, lesson_description, video_url, video_duration 
        FROM lessons WHERE lesson_id = ?
    ");
    $stmt->bind_param("i", $lesson_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $lesson = $result->num_rows > 0 ? $result->fetch_assoc() : null;
    $stmt->close();
    return $lesson;
}

function calculate_course_progress(mysqli $conn, int $user_id, int $course_id, int $lesson_id): int {
    // 1. Get the enrollment ID
    $stmt = $conn->prepare("SELECT enrollment_id FROM enrollments WHERE student_id = ? AND course_id = ?");
    $stmt->bind_param("ii", $user_id, $course_id);
    $stmt->execute();
    $result = $stmt->get_result();
    if ($result->num_rows === 0) {
        $stmt->close();
        return 0;
    }
    $enrollment_id = $result->fetch_assoc()['enrollment_id'];
    $stmt->close();

    // 2. Mark this lesson as completed in course_completion_tracking
    $stmt = $conn->prepare("
        INSERT INTO course_completion_tracking (enrollment_id, lesson_id, is_completed, completed_at) 
        VALUES (?, ?, 1, NOW()) 
        ON DUPLICATE KEY UPDATE is_completed = 1, completed_at = NOW()
    ");
    $stmt->bind_param("ii", $enrollment_id, $lesson_id);
    $stmt->execute();
    $stmt->close();

    // 3. Count total lessons in this course
    $stmt = $conn->prepare("
        SELECT COUNT(l.lesson_id) as total_lessons 
        FROM lessons l 
        JOIN course_modules m ON l.module_id = m.module_id 
        WHERE m.course_id = ?
    ");
    $stmt->bind_param("i", $course_id);
    $stmt->execute();
    $total_lessons = $stmt->get_result()->fetch_assoc()['total_lessons'];
    $stmt->close();

    // 4. Count completed lessons for this user in this course
    $stmt = $conn->prepare("
        SELECT COUNT(t.tracking_id) as completed_lessons 
        FROM course_completion_tracking t
        JOIN lessons l ON t.lesson_id = l.lesson_id
        JOIN course_modules m ON l.module_id = m.module_id
        WHERE t.enrollment_id = ? AND t.is_completed = 1 AND m.course_id = ?
    ");
    $stmt->bind_param("ii", $enrollment_id, $course_id);
    $stmt->execute();
    $completed_lessons = $stmt->get_result()->fetch_assoc()['completed_lessons'];
    $stmt->close();

    // 5. Calculate percentage
    $percentage = ($total_lessons > 0) ? round(($completed_lessons / $total_lessons) * 100) : 0;

    // 6. Update the enrollments table
    $status = ($percentage >= 100) ? 'completed' : 'in_progress';
    $stmt = $conn->prepare("UPDATE enrollments SET completion_percentage = ?, completion_status = ? WHERE enrollment_id = ?");
    $stmt->bind_param("isi", $percentage, $status, $enrollment_id);
    $stmt->execute();
    $stmt->close();

    return $percentage;
}

// ─────────────────────────────────────────────
// INSTRUCTOR FUNCTIONS
// ─────────────────────────────────────────────

// Stops the request with 403 unless the user is an active instructor/admin
function require_instructor(mysqli $conn, int $user_id): void {
    $stmt = $conn->prepare("SELECT role FROM users WHERE user_id = ? AND is_active = 1");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$row || !in_array($row['role'], ['instructor', 'admin'], true)) {
        $conn->close();
        send_error("Instructor access only", 403);
    }
}

// Stops the request with 403 unless this instructor owns the course
function require_course_owner(mysqli $conn, int $user_id, int $course_id): void {
    $stmt = $conn->prepare("SELECT course_id FROM courses WHERE course_id = ? AND instructor_id = ?");
    $stmt->bind_param("ii", $course_id, $user_id);
    $stmt->execute();
    $stmt->store_result();
    $owns = $stmt->num_rows > 0;
    $stmt->close();

    if (!$owns) {
        $conn->close();
        send_error("You do not own this course", 403);
    }
}

// Returns the course_id a module belongs to, only if this instructor owns it (else stops with 403)
function require_module_owner(mysqli $conn, int $user_id, int $module_id): int {
    $stmt = $conn->prepare("
        SELECT m.course_id FROM course_modules m
        JOIN courses c ON c.course_id = m.course_id
        WHERE m.module_id = ? AND c.instructor_id = ?
    ");
    $stmt->bind_param("ii", $module_id, $user_id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$row) {
        $conn->close();
        send_error("Module not found or not yours", 403);
    }
    return (int)$row['course_id'];
}

function get_instructor_courses(mysqli $conn, int $user_id): array {
    $stmt = $conn->prepare("
        SELECT c.course_id, c.title, c.category, c.skill_level, c.price, c.thumbnail_url, c.is_published,
          (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.course_id) AS student_count,
          (SELECT COUNT(*) FROM lessons l
             JOIN course_modules m ON l.module_id = m.module_id
             WHERE m.course_id = c.course_id) AS lesson_count
        FROM courses c
        WHERE c.instructor_id = ?
        ORDER BY c.course_id DESC
    ");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $courses = [];
    while ($row = $result->fetch_assoc()) {
        $row['course_id']     = (int)$row['course_id'];
        $row['price']         = (float)$row['price'];
        $row['is_published']  = (int)$row['is_published'];
        $row['student_count'] = (int)$row['student_count'];
        $row['lesson_count']  = (int)$row['lesson_count'];
        $courses[] = $row;
    }
    $stmt->close();
    return $courses;
}

function create_course(
    mysqli $conn, int $instructor_id, string $title, string $description,
    string $category, string $skill_level, float $price, ?string $thumbnail_url
): int {
    // New courses start as DRAFTS (is_published = 0) so students don't see unfinished courses
    $stmt = $conn->prepare("
        INSERT INTO courses (instructor_id, title, description, category, skill_level, price, thumbnail_url, is_published)
        VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    ");
    $stmt->bind_param("issssds", $instructor_id, $title, $description, $category, $skill_level, $price, $thumbnail_url);
    if (!$stmt->execute()) {
        $error = $stmt->error;
        $stmt->close();
        send_error("Could not create course: $error", 500);
    }
    $id = $stmt->insert_id;
    $stmt->close();
    return $id;
}

// Full course for the instructor: includes modules/lessons even when the course is a draft
function get_instructor_course_detail(mysqli $conn, int $course_id): ?array {
    $stmt = $conn->prepare("
        SELECT course_id, title, description, category, skill_level, price, thumbnail_url, is_published
        FROM courses WHERE course_id = ?
    ");
    $stmt->bind_param("i", $course_id);
    $stmt->execute();
    $course = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$course) return null;

    $course['course_id']    = (int)$course['course_id'];
    $course['price']        = (float)$course['price'];
    $course['is_published'] = (int)$course['is_published'];

    $mstmt = $conn->prepare("SELECT module_id, module_title, module_order FROM course_modules WHERE course_id = ? ORDER BY module_order ASC");
    $mstmt->bind_param("i", $course_id);
    $mstmt->execute();
    $mres = $mstmt->get_result();
    $modules = [];
    while ($m = $mres->fetch_assoc()) {
        $lstmt = $conn->prepare("SELECT lesson_id, lesson_title, lesson_description, video_url, lesson_order FROM lessons WHERE module_id = ? ORDER BY lesson_order ASC");
        $mid = (int)$m['module_id'];
        $lstmt->bind_param("i", $mid);
        $lstmt->execute();
        $m['module_id'] = $mid;
        $m['lessons'] = $lstmt->get_result()->fetch_all(MYSQLI_ASSOC);
        $lstmt->close();
        $modules[] = $m;
    }
    $mstmt->close();
    $course['modules'] = $modules;
    return $course;
}

function count_course_lessons(mysqli $conn, int $course_id): int {
    $stmt = $conn->prepare("
        SELECT COUNT(*) AS total FROM lessons l
        JOIN course_modules m ON l.module_id = m.module_id
        WHERE m.course_id = ?
    ");
    $stmt->bind_param("i", $course_id);
    $stmt->execute();
    $total = (int)$stmt->get_result()->fetch_assoc()['total'];
    $stmt->close();
    return $total;
}
