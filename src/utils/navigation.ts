import type { Href } from 'expo-router';
import type { Page } from '../types/classmate';

export const tabPages: Page[] = ['Home', 'Schedule', 'Exams & activities', 'Statistics', 'Settings'];

export const screens = {
  schedule: 'Schedule', activities: 'Exams & activities', statistics: 'Statistics', settings: 'Settings',
  'add-class': 'Add class', 'edit-class': 'Edit class', 'class-details': 'Class details',
  'find-class': 'Find a class', 'add-event': 'Add an event', 'edit-event': 'Edit event',
  'event-details': 'Event details', export: 'Export timetable',
} as const satisfies Record<string, Page>;

export function pageHref(page: Page, id = ''): Href {
  if (page === 'Home') return '/';
  const screen = Object.entries(screens).find(([, value]) => value === page)?.[0];
  if (!screen) return '/';
  const needsId = ['Class details', 'Edit class', 'Event details', 'Edit event'].includes(page);
  return `/${screen}${needsId && id ? `?id=${encodeURIComponent(id)}` : ''}` as Href;
}

type NavigationDriver = {
  push: (href: Href) => void;
  dismissTo: (href: Href) => void;
  replace: (href: Href) => void;
  canGoBack: () => boolean;
  back: () => void;
};

export function navigateTo(driver: NavigationDriver, page: Page, id = '') {
  const href = pageHref(page, id);
  if (tabPages.includes(page)) driver.dismissTo(href);
  else driver.push(href);
}

export function navigateBack(driver: NavigationDriver) {
  if (driver.canGoBack()) driver.back();
  else driver.replace('/');
}
