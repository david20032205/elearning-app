import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ProgressItem {
  id: number;
  title: string;
  progress: number;
  completed: number;
  lessons: number;
}

const coursesInProgress: ProgressItem[] = [
  {
    id: 1,
    title: 'React Native Fundamentals',
    progress: 75,
    completed: 9,
    lessons: 12,
  },
  {
    id: 2,
    title: 'Advanced JavaScript',
    progress: 40,
    completed: 6,
    lessons: 15,
  },
  {
    id: 3,
    title: 'UI/UX Design Principles',
    progress: 90,
    completed: 9,
    lessons: 10,
  },
];

export default function ProgressScreen() {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>My Progress</Text>

      <View style={styles.statsBox}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>85%</Text>
          <Text style={styles.statLabel}>Overall</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>3</Text>
          <Text style={styles.statLabel}>In Progress</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>8</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Courses In Progress</Text>
      {coursesInProgress.map((c) => (
        <View key={c.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{c.title}</Text>
            <Text style={styles.lessonCount}>
              {c.completed}/{c.lessons}
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${c.progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{c.progress}% Complete</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Achievements</Text>
      <View style={styles.achievements}>
        <View style={styles.achCard}>
          <Ionicons name="trophy" size={36} color="#FFD700" />
          <Text style={styles.achText}>First Course</Text>
        </View>
        <View style={styles.achCard}>
          <Ionicons name="star" size={36} color="#6200ee" />
          <Text style={styles.achText}>5 Courses</Text>
        </View>
        <View style={styles.achCard}>
          <Ionicons name="flame" size={36} color="#FF6B6B" />
          <Text style={styles.achText}>7 Day Streak</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 20 },
  statsBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    elevation: 2,
  },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#6200ee' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#333', flex: 1 },
  lessonCount: { fontSize: 13, color: '#666' },
  progressBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#6200ee', borderRadius: 4 },
  progressText: {
    fontSize: 13,
    color: '#6200ee',
    marginTop: 8,
    textAlign: 'right',
  },
  achievements: { flexDirection: 'row', justifyContent: 'space-between' },
  achCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    elevation: 2,
  },
  achText: { fontSize: 12, color: '#666', marginTop: 8, textAlign: 'center' },
});