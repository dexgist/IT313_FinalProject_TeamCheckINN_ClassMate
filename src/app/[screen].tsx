import { Redirect, useLocalSearchParams } from 'expo-router';
import { ClassMateApp } from '@/components/classmate/classmate-app';
import { screens } from '@/utils/navigation';

export default function ScreenRoute() {
  const { screen, id } = useLocalSearchParams<{ screen: string; id?: string }>();
  const page = screens[screen as keyof typeof screens];
  if (!page) return <Redirect href="/" />;
  return <ClassMateApp key={`${screen}:${id ?? ''}`} page={page} recordId={id} />;
}
