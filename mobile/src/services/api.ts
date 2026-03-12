import Config from 'react-native-config';
import type { AuthPayload, DriveFile } from '../types';

const API_URL = Config.API_URL || 'http://10.0.2.2:5000/api';
const REQUEST_TIMEOUT_MS = 12000;

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  token?: string;
  body?: Record<string, unknown>;
  formData?: FormData;
};

const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const headers: Record<string, string> = {};
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let body: string | FormData | undefined;

  if (options.formData) {
    body = options.formData;
  } else if (options.body) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      body,
      signal: controller.signal
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || 'Request failed.');
    }

    return data as T;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error(`Server did not respond within ${REQUEST_TIMEOUT_MS / 1000} seconds.`);
    }

    if (error instanceof TypeError) {
      throw new Error(`Unable to reach the server at ${API_URL}. Check that the backend is running and the API URL is correct.`);
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const api = {
  register(payload: { name: string; email: string; password: string }) {
    return request<AuthPayload>('/auth/register', {
      method: 'POST',
      body: payload
    });
  },
  login(payload: { email: string; password: string }) {
    return request<AuthPayload>('/auth/login', {
      method: 'POST',
      body: payload
    });
  },
  getFiles(token: string) {
    return request<{ files: DriveFile[] }>('/files', {
      token
    });
  },
  uploadFile(
    token: string,
    payload: {
      displayName: string;
      file: { uri: string; type: string; name: string };
    }
  ) {
    const formData = new FormData();
    formData.append('displayName', payload.displayName);
    formData.append('file', payload.file as never);

    return request<{ message: string; file: DriveFile }>('/files', {
      method: 'POST',
      token,
      formData
    });
  },
  updateFile(
    token: string,
    fileId: string,
    payload: {
      displayName?: string;
      file?: { uri: string; type: string; name: string };
    }
  ) {
    const formData = new FormData();

    if (payload.displayName) {
      formData.append('displayName', payload.displayName);
    }

    if (payload.file) {
      formData.append('file', payload.file as never);
    }

    return request<{ message: string; file: DriveFile }>(`/files/${fileId}`, {
      method: 'PUT',
      token,
      formData
    });
  },
  deleteFile(token: string, fileId: string) {
    return request<{ message: string }>(`/files/${fileId}`, {
      method: 'DELETE',
      token
    });
  }
};
