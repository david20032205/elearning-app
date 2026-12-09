import React, { useState } from 'react';
import {
  Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../config';

type Props = NativeStackScreenProps<RootStackParamList, 'AddLesson'>;

export default function AddLessonScreen({ route, navigation }: Props) {
  const { moduleId } = route.params;
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim() || !videoUrl.trim()) {
      Alert.alert('Missing info', 'A lesson needs a title and a video URL.');
      return;
    }
    try {
      setSaving(true);
      const response = await fetch(`${API_BASE_URL}/add_lesson.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.user_id,
          module_id: moduleId,
          lesson_title: title.trim(),
          lesson_description: description.trim(),
          video_url: videoUrl.trim(),
        }),
      });
      const data = await response.json();
      if (data.success) {
        navigation.goBack(); // ManageCourse refreshes itself on focus
      } else {
        Alert.alert('Error', data.message || 'Could not add the lesson');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Lesson title *</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="e.g. Setting up your environment" />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={description}
        onChangeText={setDescription}
        placeholder="What is covered in this lesson?"
        multiline
      />

      <Text style={styles.label}>Video URL *</Text>
      <TextInput
        style={styles.input}
        value={videoUrl}
        onChangeText={setVideoUrl}
        placeholder="https://.../video.mp4"
        autoCapitalize="none"
        keyboardType="url"
      />
      <Text style={styles.hint}>Use a direct link to an .mp4 file (the player can't open YouTube page links).</Text>

      <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Save Lesson</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 14, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, backgroundColor: '#fafafa',
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  hint: { fontSize: 12, color: '#888', marginTop: 6 },
  saveBtn: { backgroundColor: '#6200ee', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 24 },
  saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});