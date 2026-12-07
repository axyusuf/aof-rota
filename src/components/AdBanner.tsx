import { StyleSheet, View } from 'react-native';

import { getAdsModule, getBannerAdUnitId } from '@/services/monetization/ads';
import { useAppStore } from '@/store';

/**
 * Renders an AdMob banner for free users on native builds.
 * Returns null when the user has the ad-free subscription, or on web / Expo Go / Jest.
 */
export function AdBanner() {
  const isAdFree = useAppStore((s) => s.isAdFree);
  if (isAdFree) return null;

  const ads = getAdsModule();
  if (!ads) return null;

  const { BannerAd, BannerAdSize } = ads;
  return (
    <View style={styles.wrap}>
      <BannerAd
        unitId={getBannerAdUnitId()}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
});
