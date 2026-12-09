import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
// Import the nested types here
import { CourseDetail, CourseModule, Lesson } from '../types';
import { useAuth } from '../hooks/useAuth';

const API_BASE_URL = 'http://192.168.43.107/Elearning_Project/Elearning_APIs';

type Props = NativeStackScreenProps<RootStackParamList, 'CourseDetail'>;

export default function CourseDetailScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { user } = useAuth();
  
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    fetchCourseDetail();
    if (user) {
      checkEnrollmentStatus();
    }
  }, [id, user]);

  const fetchCourseDetail = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/get_course_detail.php?id=${id}`);
      const data = await response.json();
      if (data.success) {
        setCourse(data.course);
      } else {
        Alert.alert('Error', data.message || 'Failed to load course');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollmentStatus = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/check_enrollment.php?user_id=${user?.user_id}&course_id=${id}`
      );
      const data = await response.json();
      if (data.success) {
        setIsEnrolled(data.is_enrolled);
      }
    } catch (error) {
      console.error('Failed to check enrollment', error);
    }
  };

  const handleEnroll = async () => {
    if (!user) return;
    
    setEnrolling(true);
    try {
      const response = await fetch(`${API_BASE_URL}/enroll.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.user_id,
          course_id: id,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setIsEnrolled(true);
        Alert.alert('Success', 'You have successfully enrolled in this course!');
      } else {
        Alert.alert('Error', data.message || 'Enrollment failed');
      }
    } catch (error) {
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setEnrolling(false);
    }
  };

  const handleContinueLearning = () => {
    if (!course) return;
    if (course.modules.length > 0 && course.modules[0].lessons.length > 0) {
      const firstLessonId = course.modules[0].lessons[0].lesson_id.toString();
      navigation.navigate('Lesson', {
        id: Number(course.course_id),
        lessonId: firstLessonId,
      });
    } else {
      Alert.alert('Info', 'Course content is coming soon!');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  if (!course) {
    return (
      <View style={styles.center}>
        <Text>Course not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Image 
        source={{ uri: course.thumbnail_url || 'https://picsum.photos/400/250' }} 
        style={styles.hero} 
      />

      <View style={styles.body}>
        <Text style={styles.title}>{course.title}</Text>
        <Text style={styles.instructor}>By {course.instructor_name}</Text>

        <View style={styles.metaRow}>
          <View style={styles.meta}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={styles.metaText}>4.8 (120)</Text>
          </View>
          <View style={styles.meta}>
            <Ionicons name="bar-chart" size={16} color="#666" />
            <Text style={styles.metaText}>{course.skill_level}</Text>
          </View>
        </View>

        <Text style={styles.price}>${course.price.toFixed(2)}</Text>

        {isEnrolled ? (
          <TouchableOpacity
            style={[styles.enrollBtn, { backgroundColor: '#4CAF50' }]}
            onPress={handleContinueLearning}
          >
            <Text style={styles.enrollText}>Continue Learning</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.enrollBtn, enrolling && { opacity: 0.7 }]}
            onPress={handleEnroll}
            disabled={enrolling}
          >
            {enrolling ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.enrollText}>Enroll Now</Text>
            )}
          </TouchableOpacity>
        )}

        <Text style={styles.sectionTitle}>About this course</Text>
        <Text style={styles.description}>{course.description}</Text>

        <Text style={styles.sectionTitle}>Course Content</Text>
        
        {course.modules.length === 0 ? (
          <Text style={styles.description}>No content available yet.</Text>
        ) : (
          // Explicitly type the module callback
          course.modules.map((module: CourseModule) => (
            <View key={module.module_id} style={styles.moduleContainer}>
              <Text style={styles.moduleTitle}>{module.module_title}</Text>
              
              {/* Explicitly type the lesson callback */}
              {module.lessons.map((lesson: Lesson, index: number) => (
                <TouchableOpacity
                  key={lesson.lesson_id}
                  style={styles.lessonRow}
                  onPress={() => {
                    if (isEnrolled) {
                      navigation.navigate('Lesson', {
                        id: Number(course.course_id),
                        lessonId: lesson.lesson_id.toString(),
                      });
                    } else {
                      Alert.alert('Locked', 'Please enroll in the course to view lessons.');
                    }
                  }}
                >
                  <View style={styles.lessonNumber}>
                    <Text style={styles.lessonNumberText}>{index + 1}</Text>
                  </View>
                  <View style={styles.lessonInfo}>
                    <Text style={styles.lessonTitle}>{lesson.lesson_title}</Text>
                  </View>
                  {isEnrolled ? (
                    <Ionicons name="play-circle" size={26} color="#4CAF50" />
                  ) : (
                    <Ionicons name="lock-closed" size={22} color="#999" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  hero: { width: '100%', height: 220 },
  body: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  instructor: { fontSize: 14, color: '#666', marginTop: 4 },
  metaRow: { flexDirection: 'row', marginTop: 12, flexWrap: 'wrap' },
  meta: { flexDirection: 'row', alignItems: 'center', marginRight: 20, marginBottom: 6 },
  metaText: { fontSize: 14, color: '#333', marginLeft: 4, textTransform: 'capitalize' },
  price: { fontSize: 24, fontWeight: 'bold', color: '#6200ee', marginTop: 16 },
  enrollBtn: {
    backgroundColor: '#6200ee',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  enrollText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 24,
    marginBottom: 12,
  },
  description: { fontSize: 14, color: '#666', lineHeight: 22 },
  moduleContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  lessonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    marginTop: 4,
    borderRadius: 8,
  },
  lessonNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#f0e9ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lessonNumberText: { color: '#6200ee', fontWeight: 'bold', fontSize: 12 },
  lessonInfo: { flex: 1, marginLeft: 12 },
  lessonTitle: { fontSize: 14, fontWeight: '500', color: '#333' },
});