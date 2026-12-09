import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { useAuth } from '../hooks/useAuth';
import { LessonDetail } from '../types';

const API_BASE_URL = 'http://192.168.43.107/Elearning_Project/Elearning_APIs';
// Fallback video if the database doesn't have one
const FALLBACK_VIDEO = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

type Props = NativeStackScreenProps<RootStackParamList, 'Lesson'>;

export default function LessonScreen({ route, navigation }: Props) {
  const { id: courseId, lessonId } = route.params;
  const { user } = useAuth();
  
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  // Setup video player
  const player = useVideoPlayer(lesson?.video_url || FALLBACK_VIDEO, (p) => {
    p.loop = false;
  });

  useEffect(() => {
    fetchLesson();
  }, [lessonId]);

  const fetchLesson = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/get_lesson.php?id=${lessonId}`);
      const data = await response.json();
      if (data.success) {
        setLesson(data.lesson);
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Network Error', 'Could not load lesson');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!user || !lesson) return;
    setCompleting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/complete_lesson.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.user_id,
          course_id: courseId,
          lesson_id: lesson.lesson_id,
        }),
      });
      const data = await response.json();
      
      if (data.success) {
        Alert.alert('Success', `Lesson completed! Course progress: ${data.completion_percentage}%`);
        navigation.goBack();
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      Alert.alert('Network Error', 'Could not save progress');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <VideoView
        style={styles.video}
        player={player}
        fullscreenOptions={{ enable: true }}
        allowsPictureInPicture
        nativeControls
      />

      <View style={styles.body}>
        <Text style={styles.title}>{lesson?.lesson_title || 'Lesson'}</Text>
        
        <Text style={styles.sectionTitle}>About this lesson</Text>
        <Text style={styles.description}>
          {lesson?.lesson_description || 'No description provided for this lesson.'}
        </Text>

        <TouchableOpacity 
          style={[styles.nextBtn, completing && { opacity: 0.7 }]} 
          onPress={handleComplete}
          disabled={completing}
        >
          {completing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.nextText}>Mark as Complete</Text>
              <Ionicons name="checkmark-circle" size={22} color="#fff" />
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color="#6200ee" />
          <Text style={styles.backText}>Back to Course</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  video: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
  },
  body: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 24,
    marginBottom: 8,
  },
  description: { fontSize: 14, color: '#666', lineHeight: 22 },
  nextBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
  },
  nextText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  backBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    marginTop: 12,
  },
  backText: { color: '#6200ee', fontSize: 15, fontWeight: '600', marginLeft: 8 },
});