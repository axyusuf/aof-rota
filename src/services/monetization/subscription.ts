import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

export const AD_FREE_ENTITLEMENT_ID = 'ad_free';
export const AD_FREE_PRICE_LABEL = '110 TL / ay';

function canUseNativeBilling(): boolean {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') return false;
  return Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
}

function getPurchasesModule() {
  if (!canUseNativeBilling()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('react-native-purchases').default as typeof import('react-native-purchases').default;
  } catch {
    return null;
  }
}

function getApiKey(): string {
  if (Platform.OS === 'ios') return process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
  return process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '';
}

let configured = false;

export function isBillingConfigured(): boolean {
  return Boolean(getPurchasesModule() && getApiKey().length > 10);
}

/**
 * Configures RevenueCat on native builds and syncs the active `ad_free` entitlement.
 * Safe no-op on web, Jest, and Expo Go.
 */
export async function initSubscriptions(onStatusChange: (adFree: boolean) => void): Promise<boolean> {
  const Purchases = getPurchasesModule();
  const apiKey = getApiKey();
  if (!Purchases || apiKey.length <= 10) return false;

  try {
    if (!configured) {
      Purchases.configure({ apiKey });
      configured = true;
      Purchases.addCustomerInfoUpdateListener((info) => {
        onStatusChange(Boolean(info.entitlements.active[AD_FREE_ENTITLEMENT_ID]));
      });
    }
    const info = await Purchases.getCustomerInfo();
    const active = Boolean(info.entitlements.active[AD_FREE_ENTITLEMENT_ID]);
    onStatusChange(active);
    return active;
  } catch {
    return false;
  }
}

export async function purchaseAdFreeMonthly(): Promise<{ ok: boolean; error?: string }> {
  const Purchases = getPurchasesModule();
  const apiKey = getApiKey();
  if (!Purchases || apiKey.length <= 10) {
    return { ok: false, error: 'billing_not_configured' };
  }
  try {
    if (!configured) {
      Purchases.configure({ apiKey });
      configured = true;
    }
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current?.monthly ?? offerings.current?.availablePackages[0];
    if (!pkg) return { ok: false, error: 'package_not_found' };
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const active = Boolean(customerInfo.entitlements.active[AD_FREE_ENTITLEMENT_ID]);
    return { ok: active, error: active ? undefined : 'entitlement_inactive' };
  } catch (err: unknown) {
    const e = err as { userCancelled?: boolean; message?: string };
    if (e?.userCancelled) return { ok: false, error: 'cancelled' };
    return { ok: false, error: e?.message ?? 'purchase_failed' };
  }
}

export async function restoreAdFreePurchases(): Promise<{ ok: boolean; restored: boolean; error?: string }> {
  const Purchases = getPurchasesModule();
  const apiKey = getApiKey();
  if (!Purchases || apiKey.length <= 10) {
    return { ok: false, restored: false, error: 'billing_not_configured' };
  }
  try {
    if (!configured) {
      Purchases.configure({ apiKey });
      configured = true;
    }
    const info = await Purchases.restorePurchases();
    const active = Boolean(info.entitlements.active[AD_FREE_ENTITLEMENT_ID]);
    return { ok: true, restored: active };
  } catch (err: unknown) {
    const e = err as { message?: string };
    return { ok: false, restored: false, error: e?.message ?? 'restore_failed' };
  }
}
