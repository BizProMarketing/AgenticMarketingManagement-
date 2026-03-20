import { io, Socket } from 'socket.io-client';

const API_URL = ''; // Relative to the same host

export const getToken = () => localStorage.getItem('amms_token');
export const setToken = (token: string) => localStorage.setItem('amms_token', token);
export const removeToken = () => localStorage.removeItem('amms_token');

export const apiFetch = async (endpoint: string, options: any = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'API request failed' }));
      throw new Error(error.error || 'API request failed');
    }

    return response.json();
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out. The server might be starting up or disconnected.');
    }
    throw error;
  }
};

let socket: Socket | null = null;

export const getSocket = () => {
  if (!socket) {
    socket = io();
  }
  return socket;
};
