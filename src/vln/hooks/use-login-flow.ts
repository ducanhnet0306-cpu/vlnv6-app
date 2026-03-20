import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StorageService } from '@/services/storage-service';
import { userService } from '@/services/user-service';
import { encryptPassword } from '@/lib/utils/rsa';
import { ApiResponse } from '@/services/fetch-base';
import { AuthUser, UserRole } from '@/types/auth';

const CAPTCHA_CACHE_TTL_MS = 110 * 1000;
const CAPTCHA_EXTENDED_TTL_MS = 3 * 60 * 1000;
const CAPTCHA_PREFETCH_INTERVAL_MS = 50 * 1000;

const normalizePhone = (value: string) => value.replace(/\s+/g, '').trim();
const sanitizePhoneInput = (value: string) => value.replace(/[^\d+\s()-]/g, '');
const sanitizeOtpInput = (value: string) => value.replace(/\D/g, '').slice(0, 8);
const formatMs = (value: number) => `${value}ms`;

type UnknownRecord = Record<string, unknown>;
type LoginStep = 'login' | 'otp';
type OtpMeta = { is_2fa_app?: boolean; is_2fa_sms?: boolean; mac?: string };
type RecaptchaExecutor = { execute: (action: string) => Promise<string> };

type UseLoginFlowParams = {
  login: (token: string, refreshToken: string, user: AuthUser | string, role: UserRole | string) => Promise<void>;
  onAuthenticated: (role: UserRole | string) => void;
  recaptchaSiteKey: string;
  recaptchaRef: React.RefObject<RecaptchaExecutor | null>;
  errorMessage: string;
  captchaErrorMessage: string;
  captchaLoadErrorMessage: string;
  captchaRequestReplacedMessage: string;
};

const asRecord = (value: unknown): UnknownRecord | null => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as UnknownRecord;
};

const getStringValue = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value;
  return undefined;
};

const getNumberValue = (value: unknown): number | undefined => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const normalized = Number(value);
    if (Number.isFinite(normalized)) return normalized;
  }
  return undefined;
};

const getBooleanValue = (value: unknown): boolean | undefined => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') {
    if (value === 1) return true;
    if (value === 0) return false;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0') return false;
  }
  return undefined;
};

const resolveRole = (source: UnknownRecord): UserRole | undefined => {
  const role = getStringValue(source.role);
  if (role === 'employer' || role === 'jobseeker') return role;
  const roleId = getNumberValue(source.role_id);
  if (roleId === 2) return 'employer';
  if (roleId === 1) return 'jobseeker';
  return undefined;
};

type ParsedAuthPayload = {
  data: UnknownRecord | null;
  accessToken?: string;
  refreshToken?: string;
  role?: UserRole;
  is2faApp?: boolean;
  is2faSms?: boolean;
  mac?: string;
  message?: string;
};

const parseAuthPayload = (respData: unknown): ParsedAuthPayload => {
  const root = asRecord(respData);
  const level1 = asRecord(root?.data);
  const level2 = asRecord(level1?.data);
  const data = level2 ?? level1 ?? root;

  if (!data) {
    return { data: null };
  }

  return {
    data,
    accessToken: getStringValue(data.access_token),
    refreshToken: getStringValue(data.refresh_token),
    role: resolveRole(data),
    is2faApp: getBooleanValue(data.is_2fa_app),
    is2faSms: getBooleanValue(data.is_2fa_sms),
    mac: getStringValue(data.mac),
    message: getStringValue(data.message),
  };
};

const getResponseMessage = (resp: ApiResponse<unknown>): string => {
  const data = asRecord(resp.data);
  const nestedError = asRecord(data?.error);
  return getStringValue(resp.error?.message) || getStringValue(data?.message) || getStringValue(nestedError?.message) || '';
};

const getResponseCode = (resp: ApiResponse<unknown>): string => {
  const data = asRecord(resp.data);
  const nestedError = asRecord(data?.error);
  return getStringValue(resp.error?.code) || getStringValue(data?.code) || getStringValue(nestedError?.code) || '';
};

const getUnknownErrorMessage = (error: unknown): string => {
  const errRecord = asRecord(error);
  const response = asRecord(errRecord?.response);
  const data = asRecord(response?.data);
  const nestedError = asRecord(data?.error);
  return getStringValue(data?.message) || getStringValue(nestedError?.message) || getStringValue(errRecord?.message) || '';
};

const buildAuthUser = (payloadData: UnknownRecord | null, fallbackPhone: string): AuthUser => {
  const source = asRecord(payloadData?.user) ?? asRecord(payloadData?.profile) ?? payloadData;
  if (!source) {
    return { phone: fallbackPhone };
  }
  const nextUser: AuthUser = { ...source };
  delete nextUser.access_token;
  delete nextUser.refresh_token;
  delete nextUser.token;
  if (!Object.keys(nextUser).length) {
    return { phone: fallbackPhone };
  }
  return {
    ...nextUser,
    phone: getStringValue(nextUser.phone) || fallbackPhone,
  };
};

const isCredentialError = (message: string, code: string) => {
  if (/password|credential|invalid_login|invalid_credentials|incorrect/i.test(code || '')) return true;
  return /mật khẩu|số điện thoại|thử lại|invalid|incorrect/i.test(message);
};

const getCaptchaErrorCode = (error: unknown) => {
  const record = asRecord(error);
  const message = getStringValue(record?.message) || '';
  return message.toLowerCase();
};

export const useLoginFlow = ({
  login,
  onAuthenticated,
  recaptchaSiteKey,
  recaptchaRef,
  errorMessage,
  captchaErrorMessage,
  captchaLoadErrorMessage,
  captchaRequestReplacedMessage,
}: UseLoginFlowParams) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<LoginStep>('login');
  const [otpMeta, setOtpMeta] = useState<OtpMeta>({});
  const cachedCaptchaRef = useRef<{ token: string; createdAt: number } | null>(null);
  const prefetchingCaptchaRef = useRef(false);
  const lastCaptchaErrorCodeRef = useRef('');

  const normalizedPhone = useMemo(() => normalizePhone(phone), [phone]);
  const normalizedPassword = useMemo(() => password.trim(), [password]);
  const isLoginDisabled = useMemo(
    () => !normalizedPhone || !normalizedPassword || loading,
    [loading, normalizedPassword, normalizedPhone],
  );
  const normalizedOtp = useMemo(() => otp.trim(), [otp]);
  const isOtpDisabled = useMemo(() => !normalizedOtp || loading, [normalizedOtp, loading]);

  const getCaptcha = useCallback(async (action: string, trackError: boolean = true) => {
    if (!recaptchaSiteKey) return '';
    try {
      const token = await (recaptchaRef.current?.execute(action) ?? Promise.resolve(''));
      if (trackError) {
        lastCaptchaErrorCodeRef.current = '';
      }
      return token || '';
    } catch (errorValue: unknown) {
      if (trackError) {
        lastCaptchaErrorCodeRef.current = getCaptchaErrorCode(errorValue);
      }
      return '';
    }
  }, [recaptchaRef, recaptchaSiteKey]);

  const prefetchCaptcha = useCallback(async () => {
    if (!recaptchaSiteKey) return;
    if (prefetchingCaptchaRef.current) return;
    const cachedCaptcha = cachedCaptchaRef.current;
    if (cachedCaptcha && (Date.now() - cachedCaptcha.createdAt) < CAPTCHA_CACHE_TTL_MS) return;
    prefetchingCaptchaRef.current = true;
    try {
      const token = await getCaptcha('login_prefetch', false);
      if (token) {
        cachedCaptchaRef.current = {
          token,
          createdAt: Date.now(),
        };
      }
    } finally {
      prefetchingCaptchaRef.current = false;
    }
  }, [getCaptcha, recaptchaSiteKey]);

  useEffect(() => {
    if (step !== 'login') return;
    void prefetchCaptcha();
    if (!recaptchaSiteKey) return;
    const timer = setInterval(() => {
      void prefetchCaptcha();
    }, CAPTCHA_PREFETCH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [prefetchCaptcha, recaptchaSiteKey, step]);

  useEffect(() => {
    if (!recaptchaSiteKey || step !== 'login') return;
    if (!normalizedPhone && !normalizedPassword) return;
    const cachedCaptcha = cachedCaptchaRef.current;
    if (cachedCaptcha && (Date.now() - cachedCaptcha.createdAt) < CAPTCHA_CACHE_TTL_MS) return;
    void prefetchCaptcha();
  }, [normalizedPassword, normalizedPhone, prefetchCaptcha, recaptchaSiteKey, step]);

  const handlePhoneChange = useCallback((value: string) => {
    setPhone(sanitizePhoneInput(value));
  }, []);

  const handleOtpChange = useCallback((value: string) => {
    setOtp(sanitizeOtpInput(value));
  }, []);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleBackToLogin = useCallback(() => {
    setStep('login');
  }, []);

  const handleLogin = useCallback(async () => {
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
      lastCaptchaErrorCodeRef.current = '';
      const cleanedPhone = normalizedPhone;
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
        const captchaErrorCode = lastCaptchaErrorCodeRef.current;
        if (captchaErrorCode.includes('captcha_load_error')) {
          setError(captchaLoadErrorMessage);
          return;
        }
        if (captchaErrorCode.includes('captcha_request_replaced')) {
          setError(captchaRequestReplacedMessage);
          return;
        }
        setError(captchaErrorMessage);
        return;
      }

      const callLogin = async (passwordValue: string, captchaValue: string) => {
        const payload: { phone: string; password: string; captcha?: string; client_id?: string } = {
          phone: cleanedPhone,
          password: passwordValue,
        };
        if (captchaValue) payload.captcha = captchaValue;
        if (clientId) payload.client_id = clientId;
        return await userService.login<unknown>(payload);
      };

      const firstApiStartedAt = Date.now();
      let resp = await callLogin(normalizedPassword, captcha);
      apiLoginMs = Date.now() - firstApiStartedAt;
      const firstMessage = getResponseMessage(resp);
      const firstCode = getResponseCode(resp);
      if (!resp.success && isCredentialError(firstMessage, firstCode)) {
        const encryptedPassword = await encryptPassword(normalizedPassword);
        if (encryptedPassword !== normalizedPassword) {
          const retryApiStartedAt = Date.now();
          resp = await callLogin(encryptedPassword, captcha);
          apiLoginRetryMs = Date.now() - retryApiStartedAt;
        }
      }

      if (resp.success && resp.data) {
        const payload = parseAuthPayload(resp.data);
        if (payload.accessToken) {
          const authUser = buildAuthUser(payload.data, cleanedPhone);
          const role = payload.role || 'jobseeker';
          await login(payload.accessToken, payload.refreshToken || '', authUser, role);
          onAuthenticated(role);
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
          setError(payload.message || getResponseMessage(resp) || errorMessage);
        }
      } else {
        setError(getResponseMessage(resp) || errorMessage);
      }

      void prefetchCaptcha();
    } catch (errorValue: unknown) {
      setError(getUnknownErrorMessage(errorValue) || errorMessage);
    } finally {
      const totalMs = Date.now() - loginStartedAt;
      if (__DEV__) {
        console.log('[login-timing]', {
          total: formatMs(totalMs),
          captcha: formatMs(captchaMs),
          captchaSource,
          clientId: formatMs(clientIdMs),
          apiLogin: formatMs(apiLoginMs),
          apiLoginRetry: formatMs(apiLoginRetryMs),
        });
      }
      setLoading(false);
    }
  }, [
    captchaErrorMessage,
    captchaLoadErrorMessage,
    captchaRequestReplacedMessage,
    errorMessage,
    getCaptcha,
    isLoginDisabled,
    login,
    normalizedPassword,
    normalizedPhone,
    onAuthenticated,
    prefetchCaptcha,
    recaptchaSiteKey,
  ]);

  const handleOtpLogin = useCallback(async () => {
    if (isOtpDisabled) return;
    try {
      setLoading(true);
      setError('');
      const cleanedPhone = normalizedPhone;
      const clientId = await StorageService.getClientId();
      const resp = await userService.loginOtp<unknown>({
        otp: normalizedOtp,
        phone: cleanedPhone,
        is_2fa_app: !!otpMeta.is_2fa_app,
        is_2fa_sms: !!otpMeta.is_2fa_sms,
        mac: otpMeta.mac,
        client_id: clientId || undefined,
      });
      const payload = parseAuthPayload(resp.data);
      if (resp.success && payload.accessToken) {
        const authUser = buildAuthUser(payload.data, cleanedPhone);
        const role = payload.role || 'jobseeker';
        await login(payload.accessToken, payload.refreshToken || '', authUser, role);
        onAuthenticated(role);
      } else {
        setError(getResponseMessage(resp) || payload.message || errorMessage);
      }
    } catch (errorValue: unknown) {
      setError(getUnknownErrorMessage(errorValue) || errorMessage);
    } finally {
      setLoading(false);
    }
  }, [
    errorMessage,
    isOtpDisabled,
    login,
    normalizedOtp,
    normalizedPhone,
    onAuthenticated,
    otpMeta.is_2fa_app,
    otpMeta.is_2fa_sms,
    otpMeta.mac,
  ]);

  return {
    phone,
    setPhone: handlePhoneChange,
    password,
    setPassword,
    showPassword,
    toggleShowPassword,
    loading,
    error,
    otp,
    setOtp: handleOtpChange,
    step,
    isLoginDisabled,
    isOtpDisabled,
    handleLogin,
    handleOtpLogin,
    handleBackToLogin,
  };
};
