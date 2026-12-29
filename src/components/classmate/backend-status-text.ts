import { createElement, Fragment } from 'react';

type Status = 'Local only' | 'Connecting' | 'Connected' | 'Connection error';

export function BackendStatusText({ status }: { status: Status }) {
  const message = {
    'Local only': 'Local only · Changes stay on this device',
    Connecting: 'Connecting · Checking the server',
    Connected: 'Connected · Timetable sync is active',
    'Connection error': 'Connection error · Changes remain on this device',
  }[status];
  return createElement(Fragment, null, message);
}
