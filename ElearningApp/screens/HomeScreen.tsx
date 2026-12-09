import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, MainTabParamList } from '../App';
import { useAuth } from '../hooks/useAuth';
import { Course } from '../types';

const API_BASE_URL = 'http://192.168.43.107/Elearning_Project/Elearning_APIs';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export default function HomeScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/get_courses.php`);
      const data = await response.json();
      if (data.success) {
        setCourses(data.courses.slice(0, 5)); // Take first 5 for featured
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, 👋</Text>
          <Text style={styles.userName}>{user?.full_name ?? 'Learner'}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person-circle" size={48} color="#6200ee" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="time" size={22} color="#6200ee" />
          <Text style={styles.statNumber}>0h</Text>
          <Text style={styles.statLabel}>Learning</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="trophy" size={22} color="#6200ee" />
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="star" size={22} color="#6200ee" />
          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Certificates</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Courses</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Courses')}>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#6200ee" style={{ marginTop: 20 }} />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {courses.map((course) => (
            <TouchableOpacity
              key={course.course_id}
              style={styles.courseCard}
              onPress={() =>
                navigation.navigate('CourseDetail', { id: course.course_id })
              }
            >
              <Image 
                source={{ uri: course.thumbnail_url || 'https://picsum.photos/300/200' }} 
                style={styles.courseImage} 
              />
              <View style={styles.courseInfo}>
                <Text style={styles.courseTitle} numberOfLines={2}>
                  {course.title}
                </Text>
                <Text style={styles.instructor}>{course.instructor_name}</Text>
                <Text style={styles.price}>${course.price.toFixed(2)}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  greeting: { fontSize: 14, color: '#666' },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    elevation: 2,
  },
  statNumber: { fontSize: 18, fontWeight: 'bold', color: '#333', marginTop: 4 },
  statLabel: { fontSize: 11, color: '#666', marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  seeAll: { color: '#6200ee', fontWeight: '600' },
  courseCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: 220,
    marginLeft: 20,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 3,
  },
  courseImage: { width: '100%', height: 120 },
  courseInfo: { padding: 12 },
  courseTitle: { fontSize: 15, fontWeight: '600', color: '#333' },
  instructor: { fontSize: 13, color: '#666', marginTop: 4 },
  price: { fontSize: 15, fontWeight: 'bold', color: '#6200ee', marginTop: 6 },
});