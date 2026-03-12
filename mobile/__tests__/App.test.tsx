/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('@react-native-async-storage/async-storage', () => ({
  multiGet: jest.fn(async () => [
    ['drive_token', null],
    ['drive_user', null]
  ]),
  multiSet: jest.fn(async () => undefined),
  multiRemove: jest.fn(async () => undefined)
}));

jest.mock('react-native-config', () => ({
  API_URL: 'http://10.0.2.2:5000/api'
}));

jest.mock('react-native-document-picker', () => ({
  __esModule: true,
  default: {
    pick: jest.fn(),
    isCancel: jest.fn(() => false)
  },
  types: {
    allFiles: '*/*'
  }
}));

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
