import api from './api';
import type { User } from '../types/auth';

export const getProfile = async (): Promise<User> => {
  const response = await api.get('/profile');
  return response.data;
};

export const updateProfile = async (formData: FormData): Promise<User> => {
  const response = await api.put('/profile', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};
