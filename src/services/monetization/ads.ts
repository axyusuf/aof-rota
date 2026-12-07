import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

const GOOGLE_TEST_BANNER_ANDROID = 'ca-app-pub-3940256099942544/6300978111';
const GOOGLE_TEST_INTERSTITIAL_ANDROID = 'ca-app-pub-3940256099942544/1033173712';

export function canUseNativeAds(): boolean {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') return false;
  return Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
}

export function getAdsModule(): typeof import('react-native-google-mobile-ads') | null {
  if (!canUseNativeAds()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('react-native-google-mobile-ads') as typeof import('react-native-google-mobile-ads');
  } catch {
    return null;
  }
}

export function getBannerAdUnitId(): string {
  const custom = process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID ?? '';
  if (!__DEV__ && custom.startsWith('ca-app-pub-')) return custom;
  return GOOGLE_TEST_BANNER_ANDROID;
}

export function getInterstitialAdUnitId(): string | null {
  const custom = process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID ?? '';
  if (custom.startsWith('ca-app-pub-')) return custom;
  return __DEV__ ? GOOGLE_TEST_INTERSTITIAL_ANDROID : null;
}

let adsInitialized = false;
let examCountSinceLastAd = 0;

export async function initAds(): Promise<void> {
  if (adsInitialized) return;
  const mod = getAdsModule();
  if (!mod) return;
  try {
    await mod.default().initialize();
    adsInitialized = true;
  } catch {
    // Ad initialization failure should never block app startup.
  }
}

/**
 * Shows an interstitial ad every 2nd completed exam for non-subscribed users.
 */
export async function maybeShowInterstitial(isAdFree: boolean): Promise<void> {
  if (isAdFree) return;
  const unitId = getInterstitialAdUnitId();
  if (!unitId) return;
  const mod = getAdsModule();
  if (!mod) return;

  examCountSinceLastAd += 1;
  if (examCountSinceLastAd % 2 !== 0) return;

  try {
    const ad = mod.InterstitialAd.createForAdRequest(unitId, {
      requestNonPersonalizedAdsOnly: true,
    });
    await new Promise<void>((resolve) => {
      const unsubLoaded = ad.addAdEventListener(mod.AdEventType.LOADED, () => {
        unsubLoaded();
        void ad.show().finally(resolve);
      });
      const unsubError = ad.addAdEventListener(mod.AdEventType.ERROR, () => {
        unsubError();
        resolve();
      });
      ad.load();
    });
  } catch {
    // Ignore ad load errors so exam flow stays smooth.
  }
}
