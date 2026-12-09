import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../config';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateCourse'>;

const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

export default function CreateCourseScreen({ navigation }: Props) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('beginner');
  const [price, setPrice] = useState('0');
  const [thumbnail, setThumbnail] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!title.trim() || !category.trim()) {
      Alert.alert('Missing info', 'Please enter a title and a category.');
      return;
    }
    const priceNumber = parseFloat(price);
    if (isNaN(priceNumber) || priceNumber < 0) {
      Alert.alert('Invalid price', 'Enter 0 for a free course or a positive number.');
      return;
    }

    try {
      setSaving(true);
      const response = await fetch(`${API_BASE_URL}/create_course.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.user_id,
          title: title.trim(),
          description: description.trim(),
          category: category.trim(),
          skill_level: level,
          price: priceNumber,
          thumbnail_url: thumbnail.trim(),
        }),
      });
      const data = await response.json();
      if (data.success) {
        // Replace so "back" returns to the dashboard, not this form
        navigation.replace('ManageCourse', { courseId: data.course_id });
      } else {
        Alert.alert('Error', data.message || 'Could not create the course');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Course title *</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="e.g. React Native Masterclass" />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={description}
          onChangeText={setDescription}
          placeholder="What will students learn?"
          multiline
        />

        <Text style={styles.label}>Category *</Text>
        <TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="e.g. Development, Design" />

        <Text style={styles.label}>Skill level</Text>
        <View style={styles.chipRow}>
          {LEVELS.map((l) => (
            <TouchableOpacity
              key={l}
              style={[styles.chip, level === l && styles.chipActive]}
              onPress={() => setLevel(l)}
            >
              <Text style={[styles.chipText, level === l && styles.chipTextActive]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Price (0 = free)</Text>
        <TextInput style={styles.input} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />

        <Text style={styles.label}>Thumbnail image URL (optional)</Text>
        <TextInput
          style={styles.input}
          value={thumbnail}
          onChangeText={setThumbnail}
          placeholder="https://..."
          autoCapitalize="none"
          keyboardType="url"
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleCreate} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Create Course (as draft)</Text>}
        </TouchableOpacity>
        <Text style={styles.hint}>
          Your course stays hidden from students until you add lessons and publish it.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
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
  chipRow: { flexDirection: 'row' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: '#ddd', marginRight: 8,
  },
  chipActive: { backgroundColor: '#6200ee', borderColor: '#6200ee' },
  chipText: { color: '#555', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff', fontWeight: 'bold' },
  saveBtn: {
    backgroundColor: '#6200ee', borderRadius: 10, paddingVertical: 14,
    alignItems: 'center', marginTop: 24,
  },
  saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  hint: { textAlign: 'center', color: '#888', fontSize: 12, marginTop: 10, marginBottom: 30 },
});