import { requireOptionalNativeModule } from 'expo';

type CarrierAuthModule = {
  getMaskedPhoneNumber(): Promise<string | null>;
  authorize(): Promise<string | null>;
};

// authorize returns an operator token after the user authorizes the request.
const carrier = requireOptionalNativeModule<CarrierAuthModule>('SuiyuCarrierAuth');
const authUrl = process.env.EXPO_PUBLIC_AUTH_URL?.replace(/\/+$/, '');
const termsUrl = process.env.EXPO_PUBLIC_TERMS_URL;
const privacyUrl = process.env.EXPO_PUBLIC_PRIVACY_URL;

export const legalUrls = { terms: termsUrl, privacy: privacyUrl };
export const authConfigured = Boolean(authUrl && termsUrl && privacyUrl);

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
