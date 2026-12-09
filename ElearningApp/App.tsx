import 'react-native-gesture-handler';
import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import CoursesScreen from './screens/CoursesScreen';
import ProgressScreen from './screens/ProgressScreen';
import ProfileScreen from './screens/ProfileScreen';
import CourseDetailScreen from './screens/CourseDetailScreen';
import LessonScreen from './screens/LessonScreen';
import MyCoursesScreen from './screens/MyCoursesScreen';
import InstructorDashboardScreen from './screens/InstructorDashboardScreen';
import CreateCourseScreen from './screens/CreateCourseScreen';
import ManageCourseScreen from './screens/ManageCourseScreen';
import AddLessonScreen from './screens/AddLessonScreen';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Main: undefined;
  CourseDetail: { id: number };
  Lesson: { id: number; lessonId?: string };
  MyCourses: undefined;
  InstructorDashboard: undefined;
  CreateCourse: undefined;
  ManageCourse: { courseId: number };
  AddLesson: { moduleId: number; courseId: number };
};

export type MainTabParamList = {
  Home: undefined;
  Courses: undefined;
  Progress: undefined;
  Profile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Courses') iconName = 'book';
          else if (route.name === 'Progress') iconName = 'stats-chart';
          else if (route.name === 'Profile') iconName = 'person';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6200ee',
        tabBarInactiveTintColor: '#666',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Courses" component={CoursesScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// ─────────────────────────────────────────────
// Root Navigation
// Decides which screen to show based on Auth state
// ─────────────────────────────────────────────
function RootNavigator() {
  const { user, isLoading } = useAuth();

  // 1. Loading state (checking AsyncStorage)
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6200ee" />
      </View>
    );
  }

  // 2 & 3. Auth state decides the stack
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          // Logged In Flow
          <>
            <Stack.Screen
              name="Main"
              component={TabNavigator}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="CourseDetail"
              component={CourseDetailScreen}
              options={{ title: 'Course Details' }}
            />
            <Stack.Screen
              name="MyCourses"
              component={MyCoursesScreen}
              options={{ title: 'My Learning'}}
            />
            <Stack.Screen
              name="Lesson"
              component={LessonScreen}
              options={{ title: 'Lesson' }}
            />
            <Stack.Screen name="InstructorDashboard"
             component={InstructorDashboardScreen}
              options={{ title: 'Instructor Dashboard' }}
             />
            <Stack.Screen name="CreateCourse"
              component={CreateCourseScreen}
              options={{ title: 'New Course' }}
            />
            <Stack.Screen name="ManageCourse"
              component={ManageCourseScreen}
              options={{ title: 'Manage Course' }}
            />
            <Stack.Screen name="AddLesson"
              component={AddLessonScreen}
              options={{ title: 'Add Lesson' }}
            />
          </>
        ) : (
          // Logged Out Flow
          <>
            <Stack.Screen
              name="Login"
              component={LoginScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ headerShown: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ─────────────────────────────────────────────
// App Entry
// Wraps the app in the AuthProvider
// ─────────────────────────────────────────────
export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="auto" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});