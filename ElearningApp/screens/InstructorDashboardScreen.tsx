import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../config';

type Props = NativeStackScreenProps<RootStackParamList, 'InstructorDashboard'>;

interface InstructorCourse {
  course_id: number;
  title: string;
  category: string | null;
  skill_level: string;
  price: number;
  is_published: number;
  student_count: number;
  lesson_count: number;
}

export default function InstructorDashboardScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [courses, setCourses] = useState<InstructorCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCourses = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/instructor_courses.php?user_id=${user?.user_id}`);
      const data = await response.json();
      if (data.success) {
        setCourses(data.courses);
      } else {
        Alert.alert('Error', data.message || 'Could not load your courses');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Re-fetch every time this screen comes into focus (e.g. after creating a course)
  useFocusEffect(
    useCallback(() => {
      fetchCourses();
    }, [])
  );

  if (user?.role !== 'instructor' && user?.role !== 'admin') {
    return (
      <View style={styles.center}>
        <Ionicons name="lock-closed-outline" size={48} color="#999" />
        <Text style={styles.emptyText}>This area is for instructors only.</Text>
      </View>
    );
  }

  const totalStudents = courses.reduce((sum, c) => sum + c.student_count, 0);
  const publishedCount = courses.filter((c) => c.is_published === 1).length;

  const renderCourse = ({ item }: { item: InstructorCourse }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ManageCourse', { courseId: item.course_id })}
    >
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
        <View style={[styles.badge, item.is_published ? styles.badgeLive : styles.badgeDraft]}>
          <Text style={[styles.badgeText, item.is_published ? styles.badgeTextLive : styles.badgeTextDraft]}>
            {item.is_published ? 'Published' : 'Draft'}
          </Text>
        </View>
      </View>
      <Text style={styles.meta}>
        {item.category || 'Uncategorised'} • {item.skill_level} • ${item.price.toFixed(2)}
      </Text>
      <View style={styles.cardStats}>
        <View style={styles.stat}>
          <Ionicons name="people-outline" size={16} color="#666" />
          <Text style={styles.statText}>{item.student_count} students</Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="play-circle-outline" size={16} color="#666" />
          <Text style={styles.statText}>{item.lesson_count} lessons</Text>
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
      <View style={styles.summaryRow}>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryNumber}>{courses.length}</Text>
          <Text style={styles.summaryLabel}>Courses</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryNumber}>{publishedCount}</Text>
          <Text style={styles.summaryLabel}>Published</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryNumber}>{totalStudents}</Text>
          <Text style={styles.summaryLabel}>Students</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.newBtn} onPress={() => navigation.navigate('CreateCourse')}>
        <Ionicons name="add-circle-outline" size={20} color="#fff" />
        <Text style={styles.newBtnText}>Create New Course</Text>
      </TouchableOpacity>

      <FlatList
        data={courses}
        keyExtractor={(item) => String(item.course_id)}
        renderItem={renderCourse}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchCourses(); }} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>You haven't created any courses yet.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  summaryRow: { flexDirection: 'row', marginBottom: 14 },
  summaryBox: {
    flex: 1, backgroundColor: '#fff', borderRadius: 10, padding: 14,
    marginHorizontal: 4, alignItems: 'center', elevation: 1,
  },
  summaryNumber: { fontSize: 22, fontWeight: 'bold', color: '#6200ee' },
  summaryLabel: { fontSize: 12, color: '#666', marginTop: 2 },
  newBtn: {
    flexDirection: 'row', backgroundColor: '#6200ee', borderRadius: 10,
    paddingVertical: 13, justifyContent: 'center', alignItems: 'center', marginBottom: 14,
  },
  newBtnText: { color: '#fff', fontWeight: 'bold', marginLeft: 8, fontSize: 15 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 12, elevation: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: 'bold', color: '#222', marginRight: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeLive: { backgroundColor: '#e8f5e9' },
  badgeDraft: { backgroundColor: '#fff3e0' },
  badgeText: { fontSize: 11, fontWeight: 'bold' },
  badgeTextLive: { color: '#2e7d32' },
  badgeTextDraft: { color: '#ef6c00' },
  meta: { fontSize: 13, color: '#666', marginTop: 6, textTransform: 'capitalize' },
  cardStats: { flexDirection: 'row', marginTop: 10 },
  stat: { flexDirection: 'row', alignItems: 'center', marginRight: 18 },
  statText: { fontSize: 13, color: '#666', marginLeft: 5 },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 30, fontSize: 15 },
});