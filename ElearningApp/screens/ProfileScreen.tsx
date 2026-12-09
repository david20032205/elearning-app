import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList, MainTabParamList } from '../App';
import { useAuth } from '../hooks/useAuth';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

// We type the onPress function to accept navigation
interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: (navigation: any) => void;
}

const menuItems: MenuItem[] = [
  { icon: 'person-outline', label: 'Personal Information' },
  { icon: 'book-outline', label: 'My Courses', onPress: (nav) => nav.navigate('MyCourses') },
  { icon: 'download-outline', label: 'Downloads' },
  { icon: 'notifications-outline', label: 'Notifications' },
  { icon: 'settings-outline', label: 'Settings' },
  { icon: 'help-circle-outline', label: 'Help & Support' },
];

export default function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuth();

  const instructorItem: MenuItem = {
    icon: 'school-outline',
    label: 'Instructor Dashboard',
    onPress: (nav) => nav.navigate('InstructorDashboard'),
  };
  
  const allMenuItems: MenuItem[] =
    user?.role === 'instructor' || user?.role === 'admin'
      ? [instructorItem, ...menuItems]
      : menuItems;

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Log Out', 
          style: 'destructive',
          onPress: async () => {
            await logout();
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Profile</Text>

      {/* User Info Card */}
      <View style={styles.profileCard}>
        <Image
          source={{
            uri: user?.profile_pic ?? 'https://i.pravatar.cc/150?img=12',
          }}
          style={styles.avatar}
        />
        <Text style={styles.name}>{user?.full_name ?? 'Student'}</Text>
        <Text style={styles.email}>{user?.email ?? 'email@example.com'}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>@{user?.username ?? 'user'}</Text>
        </View>
      </View>

      {/* Menu Options */}
      <View style={styles.menu}>
        {allMenuItems.map((item, i) => (
          <TouchableOpacity 
            key={i} 
            style={styles.menuItem}
            onPress={() => {
              if (item.onPress) {
                item.onPress(navigation);
              }
            }}
          >
            <View style={styles.menuLeft}>
              <Ionicons name={item.icon} size={22} color="#333" />
              <Text style={styles.menuLabel}>{item.label}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={22} color="#FF3B30" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <Text style={styles.versionText}>App Version 1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20, paddingTop: 60 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 20 },
  
  profileCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  avatar: { width: 90, height: 90, borderRadius: 45, marginBottom: 12 },
  name: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  email: { fontSize: 14, color: '#666', marginTop: 4 },
  badge: {
    backgroundColor: '#f0e9ff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 10,
  },
  badgeText: { color: '#6200ee', fontSize: 13, fontWeight: '600' },

  menu: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  menuLabel: { fontSize: 15, color: '#333', marginLeft: 14, fontWeight: '500' },

  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#ffe5e5',
  },
  logoutText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  versionText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
    marginTop: 20,
    marginBottom: 40,
  },
});