import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';

const ACCESS_TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export const login = async (username: string, password: string): Promise<void> => {
  const response = await axios.post(`${API_BASE_URL}/token/`, { username, password });
  const { access, refresh } = response.data;
  await AsyncStorage.setItem(ACCESS_TOKEN_KEY, access);
  await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refresh);
};

export const register = async (
  username: string,
  email: string,
  password: string,
  password2: string
): Promise<void> => {
  await axios.post(`${API_BASE_URL}/users/register/`, {
    username,
    email,
    password,
    password2,
  });
};

export const logout = async (): Promise<void> => {
  await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
  await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
};

export const getAccessToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getRefreshToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
};

export const refreshToken = async (): Promise<string> => {
  const refresh = await getRefreshToken();
  if (!refresh) {
    throw new Error('No refresh token available');
  }
  const response = await axios.post(`${API_BASE_URL}/token/refresh/`, { refresh });
  const { access } = response.data;
  await AsyncStorage.setItem(ACCESS_TOKEN_KEY, access);
  return access;
};

export const isAuthenticated = async (): Promise<boolean> => {
  const token = await getAccessToken();
  return token !== null;
};
