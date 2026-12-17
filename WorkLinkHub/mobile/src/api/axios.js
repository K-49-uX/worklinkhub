import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://worklinkhub.onrender.com/api',
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('worklinkhub_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch (e) {
    // Ignore storage errors
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await AsyncStorage.multiRemove([
          'worklinkhub_token',
          'worklinkhub_user',
        ]);
      } catch (e) {
        // Ignore
      }
      if (
        error.config &&
        !['/auth/login', '/auth/register', '/auth/register-org'].includes(
          error.config.url || ''
        )
      ) {
        // Navigate to login handled by auth context
      }
    }
    return Promise.reject(error);
  }
);

export default api;