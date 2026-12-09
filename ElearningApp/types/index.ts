export interface User {
  user_id: number;
  username: string;
  email: string;
  full_name: string;
  role: 'student' | 'instructor' | 'admin';
  profile_pic?: string | null;
  bio?: string | null;
  timezone?: string;
  created_at?: string;
  last_login?: string | null;
}

export interface Course {
  course_id: number;
  title: string;
  description: string | null;
  category: string | null;
  skill_level: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  thumbnail_url: string | null;
  instructor_name: string; // Dynamically joined from the users table
}

export interface Lesson {
  lesson_id: number;
  module_id: number;
  lesson_title: string;
  lesson_description?: string | null;
  video_url?: string | null;
  video_duration?: number | null;
  pdf_resource_url?: string | null;
  lesson_order: number;
  is_free_preview: number;
}

export interface CourseModule {
  module_id: number;
  module_title: string;
  module_order: number;
  lessons: Lesson[];
}

export interface CourseDetail extends Course {
  modules: CourseModule[];
}

export interface LessonDetail{
  lesson_id: number;
  module_id: number;
  lesson_title: string;
  lesson_description: string | null;
  video_url: string | null;
  video_duration: number | null;
}