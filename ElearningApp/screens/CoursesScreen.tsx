import React, { useState, useEffect } from 'react';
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
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, MainTabParamList } from '../App';
import { Course } from '../types';

const API_BASE_URL = 'http://192.168.43.107/Elearning_Project/Elearning_APIs';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Courses'>,
  NativeStackScreenProps<RootStackParamList>
>;

const categories = ['All', 'Development', 'Design', 'Business', 'Marketing'];

export default function CoursesScreen({ navigation }: Props) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState('All');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/get_courses.php`);
      const data = await response.json();

      if (data.success) {
        setCourses(data.courses);
      } else {
        Alert.alert('Error', data.message || 'Failed to load courses');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses =
    selected === 'All'
      ? courses
      : courses.filter((c) => c.category === selected);

  const renderCourse = ({ item }: { item: Course }) => (
    <TouchableOpacity
      style={styles.courseRow}
      onPress={() => navigation.navigate('CourseDetail', { id: item.course_id })}
    >
      <Image 
        source={{ uri: item.thumbnail_url || 'https://picsum.photos/300/200' }} 
        style={styles.thumb} 
      />
      <View style={styles.rowInfo}>
        <Text style={styles.rowTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.rowInstructor}>By {item.instructor_name}</Text>
        
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color="#FFD700" />
          <Text style={styles.ratingText}>4.8 (120)</Text>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{item.skill_level}</Text>
          </View>
        </View>
        
        <Text style={styles.rowPrice}>${item.price.toFixed(2)}</Text>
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
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <Ionicons name="search" size={24} color="#333" />
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={categories}
        keyExtractor={(item) => item}
        style={styles.categoryList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.chip, selected === item && styles.chipActive]}
            onPress={() => setSelected(item)}
          >
            <Text
              style={[
                styles.chipText,
                selected === item && styles.chipTextActive,
              ]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />

      <FlatList
        data={filteredCourses}
        keyExtractor={(item) => item.course_id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={renderCourse}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No courses found for this category.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 60 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  categoryList: { paddingLeft: 20, marginBottom: 16, maxHeight: 40 },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    height: 36,
  },
  chipActive: { backgroundColor: '#6200ee', borderColor: '#6200ee' },
  chipText: { color: '#666', fontWeight: '500' },
  chipTextActive: { color: '#fff' },
  listContent: { paddingBottom: 20 },
  courseRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  thumb: { width: 120, height: 120 },
  rowInfo: { flex: 1, padding: 12, justifyContent: 'space-between' },
  rowTitle: { fontSize: 15, fontWeight: '600', color: '#333' },
  rowInstructor: { fontSize: 13, color: '#666' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ratingText: { fontSize: 12, color: '#333', marginLeft: 4 },
  levelBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  levelText: { fontSize: 10, color: '#666', textTransform: 'capitalize' },
  rowPrice: { fontSize: 16, fontWeight: 'bold', color: '#6200ee', marginTop: 4 },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#666' },
});