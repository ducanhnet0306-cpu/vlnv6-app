import React, { useMemo, useRef, useState } from 'react';
import { TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { View, Text } from '@/components/ui/themed';
import { Link, Stack, useRouter } from 'expo-router';
import { Icon } from '@/components/ui/icon';
import Button from '@/components/ui/button';
import { useAuthStore } from '@/store/use-auth-store';
import { useShallow } from 'zustand/react/shallow';
import { StorageService } from '@/services/storage-service';
import { userService } from '@/services/user-service';
import { Recaptcha } from '@/components/auth/recaptcha';
import { encryptPassword } from '@/lib/utils/rsa';

export default function SignupScreen() {
  const router = useRouter();
  const { login } = useAuthStore(useShallow((state) => ({
    login: state.login,
  })));
  const recaptchaRef = useRef<{ execute: (action: string) => Promise<string> }>(null);
  const recaptchaSiteKey = process.env.EXPO_PUBLIC_RECAPTCHA_SITE_KEY || process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_SITE_KEY || '';
  const recaptchaOrigin = process.env.EXPO_PUBLIC_RECAPTCHA_ORIGIN || process.env.NEXT_PUBLIC_ROOT || 'https://muaban.net';
  const [role, setRole] = useState<'employer' | 'jobseeker'>('jobseeker');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'form' | 'otp'>('form');

  const roleId = role === 'employer' ? 2 : 1;
  const isFormDisabled = useMemo(
    () => !phone || !password || !accepted || loading,
    [phone, password, accepted, loading]
  );
  const isOtpDisabled = useMemo(() => !otp || loading, [otp, loading]);
  const normalizePhone = (value: string) => value.replace(/\s+/g, '').trim();
  const getCaptcha = async (action: string) => {
    if (!recaptchaSiteKey) return '';
    return (await recaptchaRef.current?.execute(action)) || '';
  };
  const getAuthPayload = (respData: any) => {
    const data = respData?.data ?? respData;
    const roleValue = data?.role ?? (data?.role_id === 2 ? 'employer' : data?.role_id === 1 ? 'jobseeker' : undefined);
    return {
      data,
      accessToken: data?.access_token,
      refreshToken: data?.refresh_token,
      role: roleValue,
      message: data?.message,
    };
  };

  const handleSubmit = async () => {
    if (isFormDisabled) return;
    setLoading(true);
    setError('');
    const cleanedPhone = normalizePhone(phone);
    const resp = await userService.checkPhoneExist(cleanedPhone);
    if (resp.success) {
      const exists = Boolean(resp.data?.data ?? resp.data?.exists ?? resp.data);
      if (exists) {
        setError('Số điện thoại này đã được đăng ký. Vui lòng sử dụng số điên thoại khác');
        setLoading(false);
        return;
      }
      const clientId = await StorageService.getClientId();
      const captcha = await getCaptcha('register_send_otp');
      const otpPayload: { phone: string; is_register?: boolean; captcha?: string; client_id?: string } = {
        phone: cleanedPhone,
        is_register: true,
      };
      if (captcha) otpPayload.captcha = captcha;
      if (clientId) otpPayload.client_id = clientId;
      const otpResp = await userService.sendOtp(otpPayload);
      if (otpResp.success) {
        setStep('otp');
      } else {
        setError(otpResp.error?.message || 'Có lỗi xảy ra trong quá trình xử lý!');
      }
    } else {
      setError(resp.error?.message || 'Có lỗi xảy ra trong quá trình xử lý!');
    }
    setLoading(false);
  };

  const handleVerifyOtp = async () => {
    if (isOtpDisabled) return;
    setLoading(true);
    setError('');
    const cleanedPhone = normalizePhone(phone);
    const clientId = await StorageService.getClientId();
    const captcha = await getCaptcha('register_verify');
    const encryptedPassword = await encryptPassword(password);
    const verifyPayload: { phone: string; otp: string; captcha?: string; client_id?: string } = {
      phone: cleanedPhone,
      otp,
    };
    if (captcha) verifyPayload.captcha = captcha;
    if (clientId) verifyPayload.client_id = clientId;
    const verifyResp = await userService.verifyOtp(verifyPayload);
    if (verifyResp.success && verifyResp.data) {
      const otpVerify = verifyResp.data?.otp_verify ?? verifyResp.data?.data?.otp_verify ?? verifyResp.data?.otpVerify;
      const verifyHash = verifyResp.data?.verify_hash ?? verifyResp.data?.data?.verify_hash ?? verifyResp.data?.verifyHash;
      const registerPayload: {
        phone: string;
        password: string;
        otp: string;
        otp_verify?: string;
        verify_hash?: string;
        role_id?: number;
        captcha?: string;
        client_id?: string;
      } = {
        phone: cleanedPhone,
        password: encryptedPassword,
        otp,
        otp_verify: otpVerify,
        verify_hash: verifyHash,
        role_id: roleId,
      };
      if (captcha) registerPayload.captcha = captcha;
      if (clientId) registerPayload.client_id = clientId;
      const registerResp = await userService.register(registerPayload);
      const payload = getAuthPayload(registerResp.data);
      if (registerResp.success && payload.accessToken) {
        await login(payload.accessToken, payload.refreshToken || '', { phone: cleanedPhone }, payload.role || role);
        router.replace(payload.role === 'employer' ? '/(employer)/employer-profile' : '/(jobseeker)/account');
      } else {
        setError(registerResp.error?.message || payload.message || registerResp.data?.message || registerResp.data?.error?.message || 'Có lỗi xảy ra trong quá trình xử lý!');
      }
    } else {
      setError(verifyResp.error?.message || verifyResp.data?.message || verifyResp.data?.error?.message || 'Có lỗi xảy ra trong quá trình xử lý!');
    }
    setLoading(false);
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Đăng ký',
        }}
      />
      <View className="flex-1 bg-white">
        <ScrollView className="flex-1 px-5 pt-6" keyboardShouldPersistTaps="handled">
          {recaptchaSiteKey ? <Recaptcha ref={recaptchaRef} siteKey={recaptchaSiteKey} originUrl={recaptchaOrigin} /> : null}
          {step === 'form' ? (
            <View className="mt-6 gap-4">
              <Text className="text-sm text-[#111111] font-semibold">Bạn là:</Text>
              <View className="flex-row gap-3">
                <TouchableOpacity
                  className="flex-row items-center gap-2 px-4 py-3 rounded-full border"
                  style={role === 'employer' ? styles.roleActive : styles.roleInactive}
                  onPress={() => setRole('employer')}
                >
                  <View style={role === 'employer' ? styles.radioActive : styles.radioInactive} />
                  <Text className="text-sm text-[#111111]">Nhà tuyển dụng</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="flex-row items-center gap-2 px-4 py-3 rounded-full border"
                  style={role === 'jobseeker' ? styles.roleActive : styles.roleInactive}
                  onPress={() => setRole('jobseeker')}
                >
                  <View style={role === 'jobseeker' ? styles.radioActive : styles.radioInactive} />
                  <Text className="text-sm text-[#111111]">Người tìm việc</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                className="border border-[#e3e3e5] rounded-xl px-4 py-3 text-base text-[#111111]"
                placeholder="Số điện thoại *"
                placeholderTextColor="#999"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              <TextInput
                className="border border-[#e3e3e5] rounded-xl px-4 py-3 text-base text-[#111111]"
                placeholder="Mật khẩu *"
                placeholderTextColor="#999"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity className="flex-row items-center gap-2" onPress={() => setAccepted(!accepted)}>
                <View style={accepted ? styles.checkboxActive : styles.checkboxInactive}>
                  {accepted ? <Icon name="Check" size={14} color="#fff" /> : null}
                </View>
                <Text className="text-sm text-[#666]">
                  Bạn đã đọc và đồng ý với <Text className="text-primary">điều khoản sử dụng</Text> và{' '}
                  <Text className="text-primary">chính sách bảo mật</Text> của chúng tôi.
                </Text>
              </TouchableOpacity>
              {error ? <Text className="text-sm text-red-500">{error}</Text> : null}
              <Button
                title="Đăng ký"
                variant="primary"
                size="lg"
                full
                loading={loading}
                disabled={isFormDisabled}
                onPress={handleSubmit}
              />
              <View className="flex-row items-center gap-3 mt-2">
                <View className="flex-1 h-[1px] bg-[#e3e3e5]" />
                <Text className="text-xs text-[#666]">Đăng ký nhanh bằng</Text>
                <View className="flex-1 h-[1px] bg-[#e3e3e5]" />
              </View>
              <View className="flex-row items-center justify-center gap-4">
                <View className="w-10 h-10 rounded-full border border-[#e3e3e5] items-center justify-center">
                  <Text className="text-base font-bold text-[#EA4335]">G</Text>
                </View>
                <View className="w-10 h-10 rounded-full border border-[#e3e3e5] items-center justify-center">
                  <Text className="text-base font-bold text-[#0068FF]">Z</Text>
                </View>
                <View className="w-10 h-10 rounded-full border border-[#e3e3e5] items-center justify-center">
                  <Text className="text-base font-bold text-[#720E9E]">Y</Text>
                </View>
              </View>
              <View className="flex-row items-center justify-center mt-2">
                <Text className="text-sm text-[#666]">Bạn đã có tài khoản? </Text>
                <Link href="/login">
                  <Text className="text-sm text-primary font-semibold">Đăng nhập ngay</Text>
                </Link>
              </View>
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
                onPress={handleVerifyOtp}
              />
              <TouchableOpacity onPress={() => setStep('form')} className="items-center">
                <Text className="text-sm text-primary">Quay lại đăng ký</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
        <View className="px-5 pb-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-[#ff6f00] font-bold">muaban.net</Text>
            <Text className="text-sm text-primary font-bold">ViecLam.net</Text>
            <Text className="text-sm text-[#00a859] font-bold">mogi.vn</Text>
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  roleActive: {
    borderColor: '#084ab9',
    backgroundColor: '#e8f0f9',
  },
  roleInactive: {
    borderColor: '#e3e3e5',
    backgroundColor: '#ffffff',
  },
  radioActive: {
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: '#084ab9',
  },
  radioInactive: {
    width: 16,
    height: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  checkboxActive: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: '#084ab9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxInactive: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
