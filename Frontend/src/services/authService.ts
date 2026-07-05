import api from './api';
import type { AuthResponse, SignupResponse } from '../types/auth';

export const signup = async (data: any): Promise<SignupResponse> => {
  const response = await api.post('/auth/signup', data);
  return response.data;
};

export const verifyOtp = async (data: any): Promise<AuthResponse> => {
  const response = await api.post('/auth/verify-otp', data);
  return response.data;
};

export const login = async (data: any): Promise<AuthResponse> => {
  const response = await api.post('/auth/login', data);
  return response.data;
};

export const requestForgotPassword = async (data: any): Promise<any> => {
  const response = await api.post('/auth/forgot-password/request', data);
  return response.data;
};

export const verifyForgotPassword = async (data: any): Promise<any> => {
  const response = await api.post('/auth/forgot-password/verify', data);
  return response.data;
};
