import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'pickleball.accessToken';
const REFRESH_TOKEN_KEY = 'pickleball.refreshToken';
const USER_KEY = 'pickleball.user';

const getItem = async (key: string) => {
  if (Platform.OS === 'web') return globalThis.localStorage?.getItem(key) ?? null;
  return SecureStore.getItemAsync(key);
};

const setItem = async (key: string, value: string) => {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
};

const removeItem = async (key: string) => {
  if (Platform.OS === 'web') {
    globalThis.localStorage?.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
};

export const authStorage = {
  getToken: () => getItem(TOKEN_KEY),
  getRefreshToken: () => getItem(REFRESH_TOKEN_KEY),
  getUser: () => getItem(USER_KEY),
  saveSession: async (token: string, refreshToken: string | undefined, userJson: string) => {
    const operations = [setItem(TOKEN_KEY, token), setItem(USER_KEY, userJson)];
    if (refreshToken) operations.push(setItem(REFRESH_TOKEN_KEY, refreshToken));
    await Promise.all(operations);
  },
  saveTokens: async (token: string, refreshToken?: string) => {
    const operations = [setItem(TOKEN_KEY, token)];
    if (refreshToken) operations.push(setItem(REFRESH_TOKEN_KEY, refreshToken));
    await Promise.all(operations);
  },
  clear: async () => {
    await Promise.all([removeItem(TOKEN_KEY), removeItem(REFRESH_TOKEN_KEY), removeItem(USER_KEY)]);
  },
};
