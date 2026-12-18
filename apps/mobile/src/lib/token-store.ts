import * as SecureStore from 'expo-secure-store';
import type { TokenStore } from './session';

const KEY = 'weplace.refresh-token';

export const secureTokenStore: TokenStore = {
  get: () => SecureStore.getItemAsync(KEY),
  set: (token) => SecureStore.setItemAsync(KEY, token),
  clear: () => SecureStore.deleteItemAsync(KEY),
};
