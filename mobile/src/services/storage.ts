import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '../types';

const TOKEN_KEY = 'drive_token';
const USER_KEY = 'drive_user';

export const storage = {
  async saveSession(token: string, user: User) {
    await AsyncStorage.multiSet([
      [TOKEN_KEY, token],
      [USER_KEY, JSON.stringify(user)]
    ]);
  },
  async readSession() {
    const [[, token], [, userRaw]] = await AsyncStorage.multiGet([TOKEN_KEY, USER_KEY]);
    return {
      token,
      user: userRaw ? (JSON.parse(userRaw) as User) : null
    };
  },
  async clearSession() {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  }
};
