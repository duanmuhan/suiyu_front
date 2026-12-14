import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  authConfigured, restoreSession, getCarrierNumber, legalUrls, sendSmsCode, signInWithCarrier, signInWithSms,
} from '@/services/phone-auth';

type Mode = 'checking' | 'carrier' | 'sms';
const logo = require('@/assets/login/logo.svg');
const back = require('@/assets/login/back.svg');
const ink = '#172643';
const blue = '#2466F1';

export default function LoginScreen() {
  const [mode, setMode] = useState<Mode>('checking');
  const [maskedNumber, setMaskedNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const [retryAt, setRetryAt] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const requestInFlight = useRef(false);
  const mounted = useRef(false);
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    mounted.current = true;
    void restoreSession().then(ok => {
      if (ok && mounted.current && !requestInFlight.current) router.replace('/home');
    }).catch(() => undefined);
    let active = true;
    const timeout = setTimeout(() => {
      active = false;
      setMode('sms');
    }, 1500);

    getCarrierNumber().catch(() => null).then((number) => {
      if (!active) return;
      clearTimeout(timeout);
      if (number) setMaskedNumber(number);
      setMode(number ? 'carrier' : 'sms');
    });

    return () => {
      mounted.current = false;
      active = false;
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (!retryAt) return;
    const update = () => {
      const remaining = Math.max(0, Math.ceil((retryAt - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) setRetryAt(0);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [retryAt]);

  function switchMode(next: Mode) {
    setNotice('');
    setMode(next);
  }

  async function run(action: 'send' | 'login') {
    if (requestInFlight.current) return;
    // 临时用于开发环境预览首页。
    if (__DEV__ && action === 'login') {
      router.replace('/home');
      return;
    }
    setNotice('');
    if (!authConfigured) {
      setNotice('登录服务暂未配置。');
      return;
    }
    if (!agreed) {
      setNotice('请先阅读并同意用户协议和隐私政策。');
      return;
    }
    if (mode === 'sms' && !/^1[3-9]\d{9}$/.test(phone)) {
      setNotice('请输入有效的中国大陆手机号。');
      return;
    }
    if (mode === 'sms' && action === 'login' && !/^\d{6}$/.test(code)) {
      setNotice('请输入短信中的验证码。');
      return;
    }

    requestInFlight.current = true;
    setPending(true);
    try {
      if (mode === 'carrier') {
        const signedIn = await signInWithCarrier();
        if (!mounted.current) return;
        if (signedIn) router.replace('/home');
        else switchMode('sms');
      } else if (action === 'send') {
        const message = await sendSmsCode(`+86${phone}`);
        if (!mounted.current) return;
        setSeconds(60);
        setRetryAt(Date.now() + 60000);
        setNotice(message || '验证码已发送。');
      } else {
        await signInWithSms(`+86${phone}`, code);
        if (mounted.current) router.replace('/home');
      }
    } catch (error) {
      if (!mounted.current) return;
      if (mode === 'carrier') {
        setMode('sms');
        setNotice('一键登录暂不可用，请使用短信验证码。');
      } else {
        const message = error instanceof Error && error.name === 'Error' ? error.message : '';
        setNotice(message || '网络异常，请稍后重试。');
      }
    } finally {
      requestInFlight.current = false;
      if (mounted.current) setPending(false);
    }
  }

  function openLegal(url: string | undefined) {
    if (!url) {
      setNotice('协议链接暂未配置。');
      return;
    }
    void Linking.openURL(url).catch(() => setNotice('暂时无法打开链接。'));
  }

  const carrierMode = mode === 'carrier';
  const scale = Math.min(1, height / 852);
  const logoTop = Math.max(insets.top + 48, 162 * scale);

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      {carrierMode && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Image source={require('@/assets/login/circle-large.svg')} style={styles.circleLarge} contentFit="fill" />
          <Image source={require('@/assets/login/circle-small.svg')} style={styles.circleSmall} />
          <Image source={require('@/assets/login/wave.svg')} style={styles.wave} contentFit="fill" />
        </View>
      )}
      {mode === 'sms' && !!maskedNumber && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="返回"
          disabled={pending}
          style={[styles.back, { top: Math.max(insets.top, 53 * scale) }]}
          onPress={() => switchMode('carrier')}>
          <Image source={back} style={styles.backIcon} />
        </Pressable>
      )}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[
        styles.scrollContent, { paddingTop: logoTop, paddingBottom: insets.bottom + 24, paddingHorizontal: width > 0 && width < 360 ? 20 : 32 },
      ]}>
        <Image source={logo} style={styles.logo} contentFit="contain" accessibilityLabel="随遇" accessible />
        {mode === 'checking' ? (
          <ActivityIndicator color={blue} style={styles.checking} accessibilityLabel="正在检查一键登录" />
        ) : (
          <View style={[styles.form, { marginTop: 82 * scale }]}>
            {carrierMode ? (
              <View style={styles.numberBlock}>
                <Text style={styles.number}>{maskedNumber}</Text>
                <Text style={styles.numberLabel}>本机号码</Text>
              </View>
            ) : (
              <View style={styles.fields}>
                <View style={styles.field}>
                  <Text style={styles.countryCode}>+86</Text>
                  <View style={styles.divider} />
                  <TextInput
                    accessibilityLabel="手机号"
                    autoComplete="tel-national"
                    editable={!pending}
                    inputMode="tel"
                    maxLength={11}
                    onChangeText={(value) => {
                      setPhone(value.replace(/\D/g, ''));
                      setCode('');
                      setNotice('');
                    }}
                    placeholder="请输入手机号"
                    placeholderTextColor="#5D6E89"
                    style={styles.input}
                    value={phone}
                  />
                </View>
                <View style={styles.field}>
                  <TextInput
                    accessibilityLabel="验证码"
                    autoComplete="one-time-code"
                    editable={!pending}
                    inputMode="numeric"
                    maxLength={8}
                    onChangeText={(value) => setCode(value.replace(/\D/g, ''))}
                    placeholder="请输入验证码"
                    placeholderTextColor="#5D6E89"
                    style={styles.input}
                    value={code}
                  />
                  <Pressable
                    accessibilityRole="button"
                    disabled={pending || seconds > 0}
                    onPress={() => void run('send')}
                    style={styles.send}>
                    <Text style={[styles.link, seconds > 0 && styles.numberLabel]}>
                      {seconds > 0 ? `${seconds} 秒后重发` : '发送验证码'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy: pending, disabled: pending }}
              disabled={pending}
              onPress={() => void run('login')}
              style={({ pressed }) => [styles.primary, (pressed || pending) && styles.dimmed]}>
              <Text style={styles.primaryText}>{carrierMode ? '本机号码一键登录' : '登录'}</Text>
            </Pressable>
            <View style={styles.feedback}>
              {carrierMode && (
                <Pressable accessibilityRole="button" disabled={pending} onPress={() => switchMode('sms')}>
                  <Text style={styles.link}>短信验证码登录</Text>
                </Pressable>
              )}
              {!!notice && <Text accessibilityLiveRegion="polite" style={styles.notice}>{notice}</Text>}
            </View>
            <View style={styles.legal}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel="我已阅读并同意用户协议和隐私政策"
                accessibilityState={{ checked: agreed }}
                hitSlop={12}
                onPress={() => setAgreed(!agreed)}
                style={[styles.checkbox, agreed && styles.checked]}>
                {agreed && <Text style={styles.tick}>✓</Text>}
              </Pressable>
              <Text style={styles.legalText}>
                我已阅读并同意
                <Text accessibilityRole="link" onPress={() => openLegal(legalUrls.terms)} style={styles.legalLink}>《用户协议》</Text>
                {' 和 '}
                <Text accessibilityRole="link" onPress={() => openLegal(legalUrls.privacy)} style={styles.legalLink}>《隐私政策》</Text>
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { alignItems: 'center' },
  circleLarge: { position: 'absolute', top: -85, left: -92, width: 235, height: 208 },
  circleSmall: { position: 'absolute', top: 87, left: 79, width: 59, height: 59 },
  wave: { position: 'absolute', bottom: 0, width: '100%', height: 132 },
  back: { position: 'absolute', zIndex: 1, left: 10, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backIcon: { width: 9, height: 15 },
  logo: { width: 102, height: 142 },
  checking: { marginTop: 82 },
  form: { width: '100%', maxWidth: 400 },
  fields: { gap: 14, marginBottom: 19 },
  field: { minHeight: 49, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#DFE8F8' },
  countryCode: { color: ink, fontWeight: '700', fontSize: 14 },
  divider: { width: 1, height: 18, backgroundColor: '#DFE8F8', marginHorizontal: 17 },
  input: { color: ink, flex: 1, minWidth: 0, fontSize: 15, paddingVertical: 8 },
  send: { minHeight: 44, justifyContent: 'center', paddingLeft: 8, paddingRight: 6 },
  numberBlock: { minHeight: 131, alignItems: 'center', paddingTop: 12, gap: 8 },
  number: { color: ink, fontSize: 27, fontWeight: '700', textAlign: 'center' },
  numberLabel: { color: '#63748F', fontSize: 12 },
  primary: { minHeight: 48, borderRadius: 10, backgroundColor: '#2D6BFA', alignItems: 'center', justifyContent: 'center', padding: 8 },
  primaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  dimmed: { opacity: 0.7 },
  feedback: { minHeight: 72, paddingTop: 20, paddingBottom: 6, alignItems: 'center', gap: 6 },
  link: { color: blue, fontSize: 14 },
  notice: { color: '#576780', fontSize: 13, textAlign: 'center' },
  legal: { minHeight: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  checkbox: { width: 13, height: 13, borderWidth: 1, borderColor: '#8B9BB5', borderRadius: 2.5, alignItems: 'center', justifyContent: 'center' },
  checked: { borderColor: blue, backgroundColor: blue },
  tick: { color: '#FFFFFF', fontSize: 10, lineHeight: 11, includeFontPadding: false },
  legalText: { color: '#576780', fontSize: 11, flexShrink: 1 },
  legalLink: { color: blue },
});
