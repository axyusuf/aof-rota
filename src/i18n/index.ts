import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { tr } from './tr';

export const SUPPORTED_LANGUAGES = ['tr'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof tr };
  }
}

// Turkish only for now. To add English: create `en.ts` typed as `TranslationShape`,
// register it here and pick the language from expo-localization / the profile setting.
if (!i18n.isInitialized) {
  // eslint-disable-next-line import/no-named-as-default-member -- i18next's documented setup
  void i18n.use(initReactI18next).init({
    lng: 'tr',
    fallbackLng: 'tr',
    resources: { tr: { translation: tr } },
    interpolation: { escapeValue: false },
    returnNull: false,
  });
}

export default i18n;
