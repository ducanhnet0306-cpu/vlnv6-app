import colors from '@/constants/colors';
import React from 'react';
import { View, ActivityIndicator, ViewStyle } from 'react-native';
import { Text } from './themed';
import { useTranslation } from 'react-i18next';

const Loading = ({ headerStyle }: { headerStyle?: ViewStyle }) => {
  const { t } = useTranslation();
  return (
    <View 
      className="flex-1 justify-center items-center absolute left-0 right-0 top-0 bottom-0 bg-white/60 z-[5]"
      style={headerStyle}
    >
      <ActivityIndicator size="small" color={colors.spinner} />
      <Text className="mt-2.5 text-sm bg-white/90 text-[#004DCD]">{t('loading')}</Text>
    </View>
  );
};

export default Loading;