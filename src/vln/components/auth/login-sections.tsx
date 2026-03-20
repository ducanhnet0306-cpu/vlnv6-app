import React from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';
import Button from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/themed';
import colors from '@/constants/colors';

const INPUT_CLASS_NAME = 'border border-border rounded-sz-md px-lg py-md text-base text-text-main';

type LoginCredentialsSectionProps = {
  phone: string;
  password: string;
  showPassword: boolean;
  loading: boolean;
  error: string;
  onChangePhone: (value: string) => void;
  onChangePassword: (value: string) => void;
  onToggleShowPassword: () => void;
  onSubmit: () => void;
  isDisabled: boolean;
  labels: {
    phonePlaceholder: string;
    passwordPlaceholder: string;
    forgotPassword: string;
    submit: string;
  };
};

type LoginOtpSectionProps = {
  otp: string;
  loading: boolean;
  error: string;
  onChangeOtp: (value: string) => void;
  onSubmit: () => void;
  onBackToLogin: () => void;
  isDisabled: boolean;
  labels: {
    title: string;
    otpPlaceholder: string;
    submit: string;
    back: string;
  };
};

export const LoginCredentialsSection: React.FC<LoginCredentialsSectionProps> = ({
  phone,
  password,
  showPassword,
  loading,
  error,
  onChangePhone,
  onChangePassword,
  onToggleShowPassword,
  onSubmit,
  isDisabled,
  labels,
}) => (
  <View className="mt-2xl gap-lg">
    <TextInput
      className={INPUT_CLASS_NAME}
      placeholder={labels.phonePlaceholder}
      placeholderTextColor={colors.text.subtle}
      keyboardType="phone-pad"
      value={phone}
      onChangeText={onChangePhone}
    />
    <View className="relative">
      <TextInput
        className={`${INPUT_CLASS_NAME} pr-12`}
        placeholder={labels.passwordPlaceholder}
        placeholderTextColor={colors.text.subtle}
        secureTextEntry={!showPassword}
        value={password}
        onChangeText={onChangePassword}
      />
      <TouchableOpacity onPress={onToggleShowPassword} className="absolute right-md top-md">
        <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={18} color={colors.text.muted} />
      </TouchableOpacity>
    </View>
    <View className="items-end">
      <Text className="text-sm text-text-muted">{labels.forgotPassword}</Text>
    </View>
    {error ? <Text className="text-sm text-status-dangerDeep">{error}</Text> : null}
    <Button
      title={labels.submit}
      variant="primary"
      size="lg"
      full
      loading={loading}
      disabled={isDisabled}
      onPress={onSubmit}
    />
  </View>
);

export const LoginOtpSection: React.FC<LoginOtpSectionProps> = ({
  otp,
  loading,
  error,
  onChangeOtp,
  onSubmit,
  onBackToLogin,
  isDisabled,
  labels,
}) => (
  <View className="mt-3xl gap-lg">
    <Text className="text-base text-text-main font-semibold">{labels.title}</Text>
    <TextInput
      className={INPUT_CLASS_NAME}
      placeholder={labels.otpPlaceholder}
      placeholderTextColor={colors.text.subtle}
      keyboardType="number-pad"
      value={otp}
      onChangeText={onChangeOtp}
    />
    {error ? <Text className="text-sm text-status-dangerDeep">{error}</Text> : null}
    <Button
      title={labels.submit}
      variant="primary"
      size="lg"
      full
      loading={loading}
      disabled={isDisabled}
      onPress={onSubmit}
    />
    <TouchableOpacity onPress={onBackToLogin} className="items-center">
      <Text className="text-sm text-primary">{labels.back}</Text>
    </TouchableOpacity>
  </View>
);
