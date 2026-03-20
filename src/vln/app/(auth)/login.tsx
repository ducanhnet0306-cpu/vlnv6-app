import React, { useCallback, useMemo, useRef } from 'react';
import { TouchableOpacity, ScrollView } from 'react-native';
import { View } from '@/components/ui/themed';
import { useAuthStore } from '@/store/use-auth-store';
import { Stack, useRouter } from 'expo-router';
import { useShallow } from 'zustand/react/shallow';
import { Icon } from '@/components/ui/icon';
import { Recaptcha } from '@/components/auth/recaptcha';
import { LoginCredentialsSection, LoginOtpSection } from '@/components/auth/login-sections';
import { useSafeBack } from '@/hooks/use-safe-back';
import { useLoginFlow } from '@/hooks/use-login-flow';
import colors from '@/constants/colors';
import { useTranslation } from 'react-i18next';
import { UserRole } from '@/types/auth';
import { toast } from '@/components/ui/toast';

const resolveLoginRedirect = (role: UserRole | string) => (
  role === 'employer' ? '/(employer)/employer-profile' : '/(jobseeker)/account'
);

export default function LoginScreen() {
  const { t } = useTranslation('common');
  const { login } = useAuthStore(useShallow((state) => ({
    login: state.login,
  })));
  const router = useRouter();
  const recaptchaRef = useRef<{ execute: (action: string) => Promise<string> }>(null);
  const recaptchaSiteKey = process.env.EXPO_PUBLIC_RECAPTCHA_SITE_KEY || process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_SITE_KEY || '';
  const recaptchaOrigin = process.env.EXPO_PUBLIC_RECAPTCHA_ORIGIN || process.env.NEXT_PUBLIC_ROOT || 'https://vieclam.net';
  const { goBack } = useSafeBack({ href: '/(jobseeker)', enableHardwareBack: true });
  const handleForgotPassword = useCallback(() => {
    toast.info(t('loginScreen.forgotPasswordComingSoon'));
  }, [t]);

  const {
    phone,
    setPhone,
    password,
    setPassword,
    showPassword,
    toggleShowPassword,
    loading,
    error,
    otp,
    setOtp,
    step,
    isLoginDisabled,
    isOtpDisabled,
    handleLogin,
    handleOtpLogin,
    handleBackToLogin,
  } = useLoginFlow({
    login,
    onAuthenticated: (role) => {
      router.replace(resolveLoginRedirect(role));
    },
    recaptchaSiteKey,
    recaptchaRef,
    errorMessage: t('loginScreen.errors.processing'),
    captchaErrorMessage: t('loginScreen.errors.captcha'),
    captchaLoadErrorMessage: t('loginScreen.errors.captchaLoad'),
    captchaRequestReplacedMessage: t('loginScreen.errors.captchaBusy'),
  });

  const credentialLabels = useMemo(() => ({
    phonePlaceholder: t('loginScreen.phonePlaceholder'),
    passwordPlaceholder: t('loginScreen.passwordPlaceholder'),
    forgotPassword: t('loginScreen.forgotPassword'),
    submit: t('loginScreen.submit'),
  }), [t]);

  const otpLabels = useMemo(() => ({
    title: t('loginScreen.otpTitle'),
    otpPlaceholder: t('loginScreen.otpPlaceholder'),
    submit: t('loginScreen.otpSubmit'),
    back: t('loginScreen.backToLogin'),
  }), [t]);


  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: t('loginScreen.title'),
          headerLeft: () => (
            <TouchableOpacity className="flex-row items-center gap-xs" onPress={goBack}>
              <Icon name="ChevronLeft" size={22} color={colors.text.main} />
            </TouchableOpacity>
          ),
        }}
      />
      <View className="flex-1 bg-white">
        <ScrollView className="flex-1 px-xl pt-2xl" keyboardShouldPersistTaps="handled">
          {recaptchaSiteKey ? <Recaptcha ref={recaptchaRef} siteKey={recaptchaSiteKey} originUrl={recaptchaOrigin} /> : null}
          {step === 'login' ? (
            <LoginCredentialsSection
              phone={phone}
              password={password}
              showPassword={showPassword}
              loading={loading}
              error={error}
              onChangePhone={setPhone}
              onChangePassword={setPassword}
              onToggleShowPassword={toggleShowPassword}
              onForgotPassword={handleForgotPassword}
              onSubmit={handleLogin}
              isDisabled={isLoginDisabled}
              labels={credentialLabels}
            />
          ) : (
            <LoginOtpSection
              otp={otp}
              loading={loading}
              error={error}
              onChangeOtp={setOtp}
              onSubmit={handleOtpLogin}
              onBackToLogin={handleBackToLogin}
              isDisabled={isOtpDisabled}
              labels={otpLabels}
            />
          )}
        </ScrollView>
      </View>
    </>
  );
}
