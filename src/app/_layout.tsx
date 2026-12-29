import { Stack } from 'expo-router';
import { ClassMateProvider } from '@/providers/classmate-provider';

export default function RootLayout() {
  return <ClassMateProvider><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F4F6FC' } }} /></ClassMateProvider>;
}
