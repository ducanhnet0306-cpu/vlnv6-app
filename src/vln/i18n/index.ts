import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from '@/assets/locales/en';
import vi from '@/assets/locales/vi';

export const resources = {
  en,
  vi,
} as const;

i18n
  .use(initReactI18next)
  .init({
    resources,
    //lng: Localization.getLocales()[0]?.languageCode ?? 'vi',
    fallbackLng: 'vi',
    ns: ['common', 'account', 'setting'],
    defaultNS: 'common',

    interpolation: {
      escapeValue: false, // React đã tự động escape để chống XSS
    },
    
    react: {
      useSuspense: true, // Tránh lỗi treo UI trên mobile nếu chưa load xong
    },
  });

export default i18n;
