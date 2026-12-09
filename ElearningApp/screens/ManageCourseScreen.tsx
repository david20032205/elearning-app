import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  ActivityIndicator, Alert, Switch,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../config';

type Props = NativeStackScreenProps<RootStackParamList, 'ManageCourse'>;

interface LessonRow {
  lesson_id: number;
  lesson_title: string;
  lesson_order: number;
}
interface ModuleRow {
  module_id: number;
  module_title: string;
  module_order: number;
  lessons: LessonRow[];
}
interface ManagedCourse {
  course_id: number;
  title: string;
  description: string | null;
  is_published: number;
  modules: ModuleRow[];
}

export default function ManageCourseScreen({ route, navigation }: Props) {
  const { courseId } = route.params;
  const { user } = useAuth();
  const [course, setCourse] = useState<ManagedCourse | null>(null);
  const [loading, setLoading] = useState(true);
  const [newModule, setNewModule] = useState('');
  const [busy, setBusy] = useState(false);

  const fetchCourse = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/instructor_course_detail.php?user_id=${user?.user_id}&course_id=${courseId}`
      );
      const data = await response.json();
      if (data.success) {
        setCourse(data.course);
      } else {
        Alert.alert('Error', data.message || 'Could not load the course');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };

  // Refreshes when you come back from the Add Lesson screen
  useFocusEffect(
    useCallback(() => {
      fetchCourse();
    }, [courseId])
  );

  // Generic helper for POST actions that just need to refresh afterwards
  const post = async (endpoint: string, body: object): Promise<boolean> => {
    try {
      setBusy(true);
      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user?.user_id, ...body }),
      });
      const data = await response.json();
      if (!data.success) {
        Alert.alert('Error', data.message || 'Something went wrong');
        return false;
      }
      return true;
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAddModule = async () => {
    if (!newModule.trim()) return;
    const ok = await post('add_module.php', { course_id: courseId, module_title: newModule.trim() });
    if (ok) {
      setNewModule('');
      fetchCourse();
    }
  };

  const handleTogglePublish = async (value: boolean) => {
    const ok = await post('toggle_publish.php', { course_id: courseId, publish: value ? 1 : 0 });
    if (ok) fetchCourse();
  };

  const confirmDeleteLesson = (lesson: LessonRow) => {
    Alert.alert('Delete lesson', `Delete "${lesson.lesson_title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          if (await post('delete_lesson.php', { lesson_id: lesson.lesson_id })) fetchCourse();
        },
      },
    ]);
  };

  const confirmDeleteModule = (module: ModuleRow) => {
    Alert.alert('Delete module', `Delete "${module.module_title}" and all its lessons?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          if (await post('delete_module.php', { module_id: module.module_id })) fetchCourse();
        },
      },
    ]);
  };

  if (loading || !course) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.title}>{course.title}</Text>
        {!!course.description && <Text style={styles.desc}>{course.description}</Text>}
        <View style={styles.publishRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.publishLabel}>{course.is_published ? 'Published' : 'Draft'}</Text>
            <Text style={styles.publishHint}>
              {course.is_published ? 'Visible to students' : 'Hidden from students'}
            </Text>
          </View>
          <Switch
            value={course.is_published === 1}
            onValueChange={handleTogglePublish}
            disabled={busy}
            trackColor={{ true: '#6200ee' }}
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Modules & Lessons</Text>

      {course.modules.length === 0 && (
        <Text style={styles.empty}>No modules yet. Add your first module below.</Text>
      )}

      {course.modules.map((m) => (
        <View key={m.module_id} style={styles.moduleCard}>
          <View style={styles.moduleHeader}>
            <Text style={styles.moduleTitle}>
              {m.module_order}. {m.module_title}
            </Text>
            <TouchableOpacity onPress={() => confirmDeleteModule(m)}>
              <Ionicons name="trash-outline" size={20} color="#d32f2f" />
            </TouchableOpacity>
          </View>

          {m.lessons.map((l) => (
            <View key={l.lesson_id} style={styles.lessonRow}>
              <Ionicons name="play-circle-outline" size={20} color="#6200ee" />
              <Text style={styles.lessonTitle} numberOfLines={1}>{l.lesson_title}</Text>
              <TouchableOpacity onPress={() => confirmDeleteLesson(l)}>
                <Ionicons name="close-circle-outline" size={20} color="#999" />
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity
            style={styles.addLessonBtn}
            onPress={() => navigation.navigate('AddLesson', { moduleId: m.module_id, courseId })}
          >
            <Ionicons name="add" size={18} color="#6200ee" />
            <Text style={styles.addLessonText}>Add Lesson</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.addModuleBox}>
        <TextInput
          style={styles.moduleInput}
          value={newModule}
          onChangeText={setNewModule}
          placeholder="New module title"
        />
        <TouchableOpacity style={styles.addModuleBtn} onPress={handleAddModule} disabled={busy}>
          <Text style={styles.addModuleText}>Add</Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: '#fff', padding: 16, marginBottom: 12 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#222' },
  desc: { fontSize: 14, color: '#666', marginTop: 6 },
  publishRow: {
    flexDirection: 'row', alignItems: 'center', marginTop: 14,
    paddingTop: 14, borderTopWidth: 1, borderTopColor: '#eee',
  },
  publishLabel: { fontSize: 15, fontWeight: 'bold', color: '#222' },
  publishHint: { fontSize: 12, color: '#888', marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginHorizontal: 16, marginBottom: 8, color: '#333' },
  empty: { color: '#888', marginHorizontal: 16, marginBottom: 12 },
  moduleCard: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 12, borderRadius: 10, padding: 14 },
  moduleHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  moduleTitle: { flex: 1, fontSize: 15, fontWeight: 'bold', color: '#222', marginRight: 8 },
  lessonRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 9,
    borderTopWidth: 1, borderTopColor: '#f0f0f0',
  },
  lessonTitle: { flex: 1, marginHorizontal: 10, fontSize: 14, color: '#444' },
  addLessonBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  addLessonText: { color: '#6200ee', fontWeight: '600', marginLeft: 4 },
  addModuleBox: { flexDirection: 'row', marginHorizontal: 16, marginTop: 4 },
  moduleInput: {
    flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd',
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10,
  },
  addModuleBtn: {
    backgroundColor: '#6200ee', borderRadius: 8, paddingHorizontal: 20,
    marginLeft: 8, justifyContent: 'center',
  },
  addModuleText: { color: '#fff', fontWeight: 'bold' },
});