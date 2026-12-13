import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';

type CarrierAuthModule = {
  getMaskedPhoneNumber(): Promise<string | null>;
  authorize(): Promise<string | null>;
};

// authorize returns an operator token after the user authorizes the request.
const carrier = requireOptionalNativeModule<CarrierAuthModule>('SuiyuCarrierAuth');
const authUrl = (process.env.EXPO_PUBLIC_AUTH_URL || (__DEV__ ? 'http://127.0.0.1:8081/api/auth' : ''))?.replace(/\/+$/, '');
const termsUrl = process.env.EXPO_PUBLIC_TERMS_URL;
const privacyUrl = process.env.EXPO_PUBLIC_PRIVACY_URL;

export const legalUrls = { terms: termsUrl, privacy: privacyUrl };
export const authConfigured = Boolean(authUrl && (__DEV__ || (termsUrl && privacyUrl)));

export async function getCarrierNumber() {
  if (!authConfigured || !carrier) return null;
  return carrier.getMaskedPhoneNumber();
}

async function post(path: string, body: Record<string, string>, failure: string) {
  if (!authConfigured) throw new Error('登录服务暂未配置。');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${authUrl}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(response.status === 429 ? '操作太频繁，请稍后再试。' : failure);
    }
    const result = await response.json();
    if (path.endsWith('/verify')) {
      if (!result.token || !result.user) throw new Error('登录响应不完整');
      await saveToken(result.token);
      currentUser = result.user;
    }
    return result.message as string | undefined;
  } finally {
    clearTimeout(timeout);
  }
}

// Both verification endpoints must establish the server session before returning 2xx.
export async function signInWithCarrier() {
  const token = await carrier?.authorize();
  if (!token) return false;
  await post('/carrier/verify', { token }, '一键登录失败，请使用短信验证码。');
  return true;
}

export function sendSmsCode(phone: string) {
  return post('/sms/send', { phone }, '验证码发送失败，请稍后重试。');
}

export function signInWithSms(phone: string, code: string) {
  return post('/sms/verify', { phone, code }, '验证码无效或已过期，请重试。');
}


type User = { username: string; avatar: string; tags?: string[] };
let currentUser: User | undefined;
const key = 'suiyu.session';
const readToken = () => Platform.OS === 'web' ? sessionStorage.getItem(key) : SecureStore.getItemAsync(key);
async function saveToken(token: string) {
  if (Platform.OS === 'web') sessionStorage.setItem(key, token);
  else await SecureStore.setItemAsync(key, token);
}

export function getProfile() {
  if (!currentUser || !authUrl) return;
  return { ...currentUser, avatar: new URL(currentUser.avatar, authUrl).href };
}

export async function restoreSession() {
  if (!authConfigured) return false;
  const token = await readToken();
  if (!token) return false;
  const response = await fetch(authUrl + '/me', { headers: { Authorization: 'Bearer ' + token } });
  if (!response.ok) return false;
  currentUser = await response.json();
  return true;
}

export async function logout() {
  const token = await readToken();
  await saveToken('');
  currentUser = undefined;
  if (token) void fetch(authUrl + '/logout', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token },
  }).catch(() => undefined);
}

export async function saveTags(tags: string[]) {
  const token = await readToken();
  if (!token || !currentUser) throw new Error('请先登录');
  const response = await fetch(authUrl + '/me/tags', {
    method: 'PUT',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ tags }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(response.status === 401 ? '登录已过期，请重新登录' : '标签保存失败，请重试');
  const user: User = await response.json();
  if (token === await readToken()) currentUser = user;
  return user.tags ?? [];
}
