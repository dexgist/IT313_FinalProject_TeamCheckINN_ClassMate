import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BackendStatusText } from '../src/components/classmate/backend-status-text.ts';
import { navigateBack, navigateTo } from '../src/utils/navigation.ts';

test('backend status component explains loading, error, empty and connected states', () => {
  const render = (status) => renderToStaticMarkup(createElement(BackendStatusText, { status }));
  assert.match(render('Connecting'), /Checking the server/);
  assert.match(render('Connection error'), /Changes remain on this device/);
  assert.match(render('Local only'), /Changes stay on this device/);
  assert.match(render('Connected'), /sync is active/);
});

test('back returns from editing to the same details and then the originating screen', () => {
  const stack = ['/schedule'];
  const driver = {
    push: (href) => stack.push(href),
    replace: (href) => { stack[stack.length - 1] = href; },
    dismissTo: (href) => { const index = stack.lastIndexOf(href); if (index < 0) stack[stack.length - 1] = href; else stack.splice(index + 1); },
    canGoBack: () => stack.length > 1,
    back: () => stack.pop(),
  };
  navigateTo(driver, 'Class details', 'c1');
  navigateTo(driver, 'Edit class', 'c1');
  navigateBack(driver);
  assert.deepEqual(stack, ['/schedule', '/class-details?id=c1']);
  navigateBack(driver);
  assert.deepEqual(stack, ['/schedule']);
  navigateBack(driver);
  assert.deepEqual(stack, ['/']);
  navigateTo(driver, 'Event details', 'e1');
  navigateTo(driver, 'Edit event', 'e1');
  navigateBack(driver);
  assert.equal(stack.at(-1), '/event-details?id=e1');
});
