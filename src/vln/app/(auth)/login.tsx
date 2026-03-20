import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { useAuthStore } from '@/store/use-auth-store';
import { Stack, useRouter } from 'expo-router';
import Button from '@/components/ui/button';
import { useShallow } from 'zustand/react/shallow';
import { Icon } from '@/components/ui/icon';
import { StorageService } from '@/services/storage-service';
import { userService } from '@/services/user-service';
import { Recaptcha } from '@/components/auth/recaptcha';
import { encryptPassword } from '@/lib/utils/rsa';
import { useSafeBack } from '@/hooks/use-safe-back';


export default function LoginScreen() {
  const CAPTCHA_CACHE_TTL_MS = 110 * 1000;
  const CAPTCHA_EXTENDED_TTL_MS = 3 * 60 * 1000;
  const CAPTCHA_PREFETCH_INTERVAL_MS = 50 * 1000;
  const { login } = useAuthStore(useShallow((state) => ({
    login: state.login,
  })));
  const router = useRouter();
  const recaptchaRef = useRef<{ execute: (action: string) => Promise<string> }>(null);
  const recaptchaSiteKey = process.env.EXPO_PUBLIC_RECAPTCHA_SITE_KEY || process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_SITE_KEY || '';
  const recaptchaOrigin = process.env.EXPO_PUBLIC_RECAPTCHA_ORIGIN || process.env.NEXT_PUBLIC_ROOT || 'https://vieclam.net';
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'login' | 'otp'>('login');
  const [otpMeta, setOtpMeta] = useState<{ is_2fa_app?: boolean; is_2fa_sms?: boolean; mac?: string }>({});
  const cachedCaptchaRef = useRef<{ token: string; createdAt: number } | null>(null);
  const prefetchingCaptchaRef = useRef(false);
  const { goBack } = useSafeBack({ href: '/(jobseeker)', enableHardwareBack: true });

  const isLoginDisabled = useMemo(() => !phone || !password || loading, [phone, password, loading]);
  const isOtpDisabled = useMemo(() => !otp || loading, [otp, loading]);
  const normalizePhone = (value: string) => value.replace(/\s+/g, '').trim();
  const getCaptcha = useCallback(async (action: string) => {
    if (!recaptchaSiteKey) return '';
    try {
      const token = await (recaptchaRef.current?.execute(action) ?? Promise.resolve(''));
      return token || '';
    } catch {
      return '';
    }
  }, [recaptchaSiteKey]);
  const getAuthPayload = (respData: any) => {
    const data = respData?.data?.data ?? respData?.data ?? respData;
    const roleValue = data?.role ?? (data?.role_id === 2 ? 'employer' : data?.role_id === 1 ? 'jobseeker' : undefined);
    return {
      data,
      accessToken: data?.access_token,
      refreshToken: data?.refresh_token,
      role: roleValue,
      is2faApp: data?.is_2fa_app,
      is2faSms: data?.is_2fa_sms,
      mac: data?.mac,
      message: data?.message,
    };
  };
  const getResponseMessage = (resp: any) => (
    resp?.error?.message ||
    resp?.data?.message ||
    resp?.data?.error?.message ||
    ''
  );
  const getResponseCode = (resp: any) => (
    resp?.error?.code ||
    resp?.data?.code ||
    resp?.data?.error?.code ||
    ''
  );
  const formatMs = (value: number) => `${value}ms`;
  const maskToken = (value: string | null | undefined) => {
    if (!value) return null;
    if (value.length <= 14) return value;
    return `${value.slice(0, 8)}...${value.slice(-6)}`;
  };
  const isCredentialError = (message: string, code: string) => {
    if (/password|credential|invalid_login|invalid_credentials|incorrect/i.test(code || '')) return true;
    return /mật khẩu|số điện thoại|thử lại|invalid|incorrect/i.test(message);
  };
  const prefetchCaptcha = useCallback(async () => {
    if (!recaptchaSiteKey) return;
    if (prefetchingCaptchaRef.current) return;
    const cachedCaptcha = cachedCaptchaRef.current;
    if (cachedCaptcha && (Date.now() - cachedCaptcha.createdAt) < CAPTCHA_CACHE_TTL_MS) return;
    prefetchingCaptchaRef.current = true;
    try {
      const token = await getCaptcha('login_prefetch');
      if (token) {
        cachedCaptchaRef.current = {
          token,
          createdAt: Date.now(),
        };
      }
    } finally {
      prefetchingCaptchaRef.current = false;
    }
  }, [CAPTCHA_CACHE_TTL_MS, getCaptcha, recaptchaSiteKey]);

  useEffect(() => {
    void prefetchCaptcha();
    if (!recaptchaSiteKey) return;
    const timer = setInterval(() => {
      void prefetchCaptcha();
    }, CAPTCHA_PREFETCH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [CAPTCHA_PREFETCH_INTERVAL_MS, prefetchCaptcha, recaptchaSiteKey]);

  useEffect(() => {
    if (!recaptchaSiteKey || step !== 'login') return;
    if (!phone && !password) return;
    const cachedCaptcha = cachedCaptchaRef.current;
    if (cachedCaptcha && (Date.now() - cachedCaptcha.createdAt) < CAPTCHA_CACHE_TTL_MS) return;
    void prefetchCaptcha();
  }, [CAPTCHA_CACHE_TTL_MS, password, phone, prefetchCaptcha, recaptchaSiteKey, step]);

  const handleLogin = async () => {
    if (isLoginDisabled) return;
    const loginStartedAt = Date.now();
    let clientIdMs = 0;
    let captchaMs = 0;
    let captchaSource = 'execute';
    let apiLoginMs = 0;
    let apiLoginRetryMs = 0;
    try {
      setLoading(true);
      setError('');
      const cleanedPhone = normalizePhone(phone);
      const cachedCaptcha = cachedCaptchaRef.current;
      const cachedCaptchaAge = cachedCaptcha ? (Date.now() - cachedCaptcha.createdAt) : Number.POSITIVE_INFINITY;
      const hasValidCachedCaptcha = Boolean(cachedCaptcha && cachedCaptchaAge < CAPTCHA_CACHE_TTL_MS);
      const hasExtendedCachedCaptcha = Boolean(cachedCaptcha && cachedCaptchaAge < CAPTCHA_EXTENDED_TTL_MS);
      if (hasValidCachedCaptcha) {
        captchaSource = 'cache';
      }
      const [clientIdResult, captchaResult] = await Promise.all([
        (async () => {
          const startedAt = Date.now();
          const value = await StorageService.getClientId();
          return { value, ms: Date.now() - startedAt };
        })(),
        (async () => {
          if (hasValidCachedCaptcha) {
            const value = cachedCaptcha?.token || '';
            cachedCaptchaRef.current = null;
            return { value, ms: 0 };
          }
          const startedAt = Date.now();
          const value = await getCaptcha('login');
          const ms = Date.now() - startedAt;
          if (!value && hasExtendedCachedCaptcha) {
            captchaSource = 'stale-cache';
            cachedCaptchaRef.current = null;
            return { value: cachedCaptcha?.token || '', ms };
          }
          return { value, ms };
        })(),
      ]);
      const clientId = clientIdResult.value;
      const captcha = captchaResult.value;
      clientIdMs = clientIdResult.ms;
      captchaMs = captchaResult.ms;
      if (recaptchaSiteKey && !captcha) {
        setError('Không thể xác thực bảo mật, vui lòng thử lại!');
        return;
      }

      const callLogin = async (passwordValue: string, captchaValue: string) => {
        const loginPayload: { phone: string; password: string; captcha?: string; client_id?: string } = {
          phone: cleanedPhone,
          password: passwordValue,
        };
        if (captchaValue) loginPayload.captcha = captchaValue;
        if (clientId) loginPayload.client_id = clientId;
        return await userService.login(loginPayload);
      };

      const firstApiStartedAt = Date.now();
      let resp = await callLogin(password, captcha);
      apiLoginMs = Date.now() - firstApiStartedAt;
      const firstMessage = getResponseMessage(resp);
      const firstCode = getResponseCode(resp);
      if (!resp.success && isCredentialError(firstMessage, firstCode)) {
        const encryptedPassword = await encryptPassword(password);
        if (encryptedPassword !== password) {
          const retryApiStartedAt = Date.now();
          resp = await callLogin(encryptedPassword, captcha);
          apiLoginRetryMs = Date.now() - retryApiStartedAt;
        }
      }

      if (resp.success && resp.data) {
        const payload = getAuthPayload(resp.data);
        if (payload.accessToken) {
          console.log('[login-screen] API trả token', {
            hasToken: !!payload.accessToken,
            token: maskToken(payload.accessToken),
            role: payload.role || 'jobseeker',
          });
          await login(payload.accessToken, payload.refreshToken || '', { phone: cleanedPhone }, payload.role || 'jobseeker');
          router.replace(payload.role === 'employer' ? '/(employer)/employer-profile' : '/(jobseeker)/account');
        } else if (payload.is2faApp || payload.is2faSms) {
          setOtpMeta({
            is_2fa_app: payload.is2faApp,
            is_2fa_sms: payload.is2faSms,
            mac: payload.mac,
          });
          if (payload.is2faSms) {
            await userService.sendOtp({ phone: cleanedPhone, is_register: false, captcha: '' });
          }
          setStep('otp');
        } else {
          setError(payload.message || getResponseMessage(resp) || 'Có lỗi xảy ra trong quá trình xử lý!');
        }
      } else {
        setError(getResponseMessage(resp) || 'Có lỗi xảy ra trong quá trình xử lý!');
      }
      void prefetchCaptcha();
    } finally {
      const totalMs = Date.now() - loginStartedAt;
      console.log('[login-timing]', {
        total: formatMs(totalMs),
        captcha: formatMs(captchaMs),
        captchaSource,
        clientId: formatMs(clientIdMs),
        apiLogin: formatMs(apiLoginMs),
        apiLoginRetry: formatMs(apiLoginRetryMs),
      });
      setLoading(false);
    }
  };

  const handleOtpLogin = async () => {
    if (isOtpDisabled) return;
    setLoading(true);
    setError('');
    const cleanedPhone = normalizePhone(phone);
    const clientId = await StorageService.getClientId();
    const resp = await userService.loginOtp({
      otp,
      phone: cleanedPhone,
      is_2fa_app: !!otpMeta.is_2fa_app,
      is_2fa_sms: !!otpMeta.is_2fa_sms,
      mac: otpMeta.mac,
      client_id: clientId || undefined,
    });
    const payload = getAuthPayload(resp.data);
    if (resp.success && payload.accessToken) {
      await login(payload.accessToken, payload.refreshToken || '', { phone: cleanedPhone }, payload.role || 'jobseeker');
      router.replace(payload.role === 'employer' ? '/(employer)/employer-profile' : '/(jobseeker)/account');
    } else {
      setError(resp.error?.message || payload.message || resp.data?.message || resp.data?.error?.message || 'Có lỗi xảy ra trong quá trình xử lý!');
    }
    setLoading(false);
  };


  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Đăng nhập',
          headerLeft: () => (
            <TouchableOpacity className="flex-row items-center gap-1" onPress={goBack}>
              <Icon name="ChevronLeft" size={22} color="#111111" />
            </TouchableOpacity>
          ),
        }}
      />
      <View className="flex-1 bg-white">
        <ScrollView className="flex-1 px-5 pt-6" keyboardShouldPersistTaps="handled">
          {recaptchaSiteKey ? <Recaptcha ref={recaptchaRef} siteKey={recaptchaSiteKey} originUrl={recaptchaOrigin} /> : null}
          {step === 'login' ? (
            <View className="mt-6 gap-4">
              <TextInput
                className="border border-[#e3e3e5] rounded-xl px-4 py-3 text-base text-[#111111]"
                placeholder="Số điện thoại *"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              <View className="relative">
                <TextInput
                  className="border border-[#e3e3e5] rounded-xl px-4 py-3 text-base text-[#111111] pr-12"
                  placeholder="Mật khẩu *"
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="absolute right-3 top-3">
                  <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={18} color="#666" />
                </TouchableOpacity>
              </View>
              <View className="items-end">
                <Text className="text-sm text-[#666]">Quên mật khẩu?</Text>
              </View>
              {error ? <Text className="text-sm text-red-500">{error}</Text> : null}
              <Button
                title="Đăng nhập"
                variant="primary"
                size="lg"
                full
                loading={loading}
                disabled={isLoginDisabled}
                onPress={handleLogin}
              />
            </View>
          ) : (
            <View className="mt-8 gap-4">
              <Text className="text-base text-[#111111] font-semibold">Nhập mã OTP</Text>
              <TextInput
                className="border border-[#e3e3e5] rounded-xl px-4 py-3 text-base text-[#111111]"
                placeholder="Mã OTP"
                placeholderTextColor="#999"
                keyboardType="number-pad"
                value={otp}
                onChangeText={setOtp}
              />
              {error ? <Text className="text-sm text-red-500">{error}</Text> : null}
              <Button
                title="Xác nhận"
                variant="primary"
                size="lg"
                full
                loading={loading}
                disabled={isOtpDisabled}
                onPress={handleOtpLogin}
              />
              <TouchableOpacity onPress={() => setStep('login')} className="items-center">
                <Text className="text-sm text-primary">Quay lại đăng nhập</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    </>
  );
}
