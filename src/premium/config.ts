import { Platform } from 'react-native';

// RevenueCat configuration. Public SDK keys are safe to ship in the app bundle
// (they're "public" by design), but we read them from build-time env vars so
// they stay out of source control and can differ per environment.
//
// Set these in `.env` / EAS secrets (see `.env.example`):
//   EXPO_PUBLIC_REVENUECAT_IOS_KEY
//   EXPO_PUBLIC_REVENUECAT_ANDROID_KEY
//
// When no key is present (e.g. local dev, Expo Go, CI) the app falls back to the
// mock provider so the paywall stays fully functional without a native build.

const IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
const ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';

/** The RevenueCat public SDK key for the current platform, or '' if unset. */
export const getRevenueCatApiKey = (): string => {
  switch (Platform.OS) {
    case 'ios':
      return IOS_KEY;
    case 'android':
      return ANDROID_KEY;
    default:
      return '';
  }
};

/** True when a usable RevenueCat key exists for this platform. */
export const isRevenueCatConfigured = (): boolean => getRevenueCatApiKey().length > 0;
