import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import type { RootStackParamList } from '../App';
import { useAuth } from '../hooks/useAuth';

// Base URL for the API
const API_BASE_URL = 'http://10.40.1.109/Elearning_Project/Elearning_APIs';

type Props = NativeStackScreenProps<RootStackParamList, 'MyCourses'>;

interface EnrolledCourse {
  course_id: number;
  title: string;
  thumbnail_url: string;
  skill_level: string;
  completion_percentage: number;
  instructor_name: string;
}

export default function MyCoursesScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
    fetchMyCourses();
  }, [])
);

  const fetchMyCourses = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/get_my_courses.php?user_id=${user?.user_id}`
      );
      const data = await response.json();

      if (data.success) {
        setCourses(data.courses);
      } else {
        Alert.alert('Error', data.message || 'Failed to load your courses');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };

  const renderCourse = ({ item }: { item: EnrolledCourse }) => (
    <TouchableOpacity
      style={styles.courseCard}
      onPress={() => navigation.navigate('CourseDetail', { id: item.course_id })}
    >
      <Image
        source={{ uri: item.thumbnail_url }}
        style={styles.courseImage}
      />
      <View style={styles.courseInfo}>
        <Text style={styles.courseTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.instructor}>By {item.instructor_name}</Text>
        
        <View style={styles.progressRow}>
          <View style={styles.progressBarBg}>
            <View 
              style={[styles.progressBarFill, { width: `${item.completion_percentage}%` }]} 
            />
          </View>
          <Text style={styles.progressText}>{item.completion_percentage}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={courses}
        keyExtractor={(item) => item.course_id.toString()}
        renderItem={renderCourse}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>You haven't enrolled in any courses yet.</Text>
            <TouchableOpacity 
              style={styles.browseBtn}
              onPress={() => navigation.navigate('Main')}
            >
              <Text style={styles.browseText}>Browse Courses</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 20 },
  courseCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  courseImage: { width: '100%', height: 140 },
  courseInfo: { padding: 16 },
  courseTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  instructor: { fontSize: 13, color: '#666', marginBottom: 12 },
  progressRow: { flexDirection: 'row', alignItems: 'center' },
  progressBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 10,
  },
  progressBarFill: { height: '100%', backgroundColor: '#4CAF50', borderRadius: 4 },
  progressText: { fontSize: 12, fontWeight: 'bold', color: '#4CAF50' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { fontSize: 16, color: '#666', marginTop: 16, marginBottom: 20 },
  browseBtn: {
    backgroundColor: '#6200ee',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  browseText: { color: '#fff', fontWeight: 'bold' },
});