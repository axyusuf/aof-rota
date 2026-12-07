import Constants from 'expo-constants';
import { router } from 'expo-router';
import { CalendarDays, Crown, Globe, Info, Pencil, RotateCcw, ShieldCheck, Sparkles, Target, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, Card, ConfirmDialog, PageTitle, Screen, SegmentedControl, Text } from '@/components/ui';
import { formatDateLong } from '@/lib/date';
import { isRealAiEnabled } from '@/services/ai/client';
import {
  AD_FREE_PRICE_LABEL,
  purchaseAdFreeMonthly,
  restoreAdFreePurchases,
} from '@/services/monetization/subscription';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import type { ThemeMode } from '@/types/models';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const profile = useAppStore((s) => s.profile);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const isAdFree = useAppStore((s) => s.isAdFree);
  const setAdFree = useAppStore((s) => s.setAdFree);
  const resetAll = useAppStore((s) => s.resetAll);
  const courses = useAppStore((s) => s.courses.length);
  const cards = useAppStore((s) => s.flashcards.length);
  const attempts = useAppStore((s) => s.attempts.length);
  const [confirmReset, setConfirmReset] = useState(false);
  const [billingMsg, setBillingMsg] = useState<string | null>(null);
  const [billingBusy, setBillingBusy] = useState(false);

  const handleSubscribe = async () => {
    setBillingBusy(true);
    setBillingMsg(null);
    const res = await purchaseAdFreeMonthly();
    setBillingBusy(false);
    if (res.ok) {
      setAdFree(true);
      setBillingMsg(t('profile.purchaseSuccess'));
    } else if (res.error === 'billing_not_configured') {
      setBillingMsg(t('profile.billingPending'));
    } else if (res.error !== 'cancelled') {
      setBillingMsg(res.error ?? t('profile.billingPending'));
    }
  };

  const handleRestore = async () => {
    setBillingBusy(true);
    setBillingMsg(null);
    const res = await restoreAdFreePurchases();
    setBillingBusy(false);
    if (res.restored) {
      setAdFree(true);
      setBillingMsg(t('profile.restoreSuccess'));
    } else if (res.error === 'billing_not_configured') {
      setBillingMsg(t('profile.billingPending'));
    } else {
      setBillingMsg(t('profile.restoreNone'));
    }
  };

  if (!profile) return null;

  return (
    <Screen>
      <PageTitle title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <Section title={t('profile.goals')}>
        <Card style={styles.profileCard}>
          <InfoRow
            icon={CalendarDays}
            label={profile.examLabel || t('profile.examDate')}
            value={profile.examDate ? formatDateLong(profile.examDate) : t('profile.examUnset')}
          />
          <InfoRow icon={Target} label={t('profile.dailyGoal')} value={t('common.minutes', { count: profile.dailyGoalMinutes })} />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text variant="micro" color="textTertiary">
            {t('profile.stats', { courses, cards, attempts })}
          </Text>
          <Button label={t('profile.edit')} icon={Pencil} variant="secondary" size="sm" onPress={() => router.push('/profile/edit')} />
        </Card>
      </Section>

      <Section title={t('profile.appearance')}>
        <SegmentedControl<ThemeMode>
          value={themeMode}
          onChange={setThemeMode}
          options={(['system', 'dark', 'light'] as const).map((m) => ({ value: m, label: t(`profile.theme.${m}`) }))}
        />
      </Section>

      <Section title={t('profile.language')}>
        <Card style={styles.row}>
          <Globe size={18} color={colors.textSecondary} />
          <Text variant="body" style={styles.flex}>
            {t('profile.languageValue')}
          </Text>
          <Text variant="caption" color="textTertiary">
            {t('profile.languageSoon')}
          </Text>
        </Card>
      </Section>

      <Section title={t('profile.subscriptionTitle')}>
        <Card style={styles.accountCard}>
          <View style={styles.row}>
            <Crown size={18} color={isAdFree ? colors.secondary : colors.primary} />
            <Text variant="caption" color="textSecondary" style={styles.flex}>
              {isAdFree ? t('profile.adFreeActive') : t('profile.adFreePromo', { price: AD_FREE_PRICE_LABEL })}
            </Text>
          </View>
          {!isAdFree ? (
            <Button
              label={t('profile.subscribeButton', { price: AD_FREE_PRICE_LABEL })}
              icon={Crown}
              loading={billingBusy}
              onPress={handleSubscribe}
              fullWidth
            />
          ) : null}
          <Button
            label={t('profile.restoreButton')}
            icon={RotateCcw}
            variant="secondary"
            size="sm"
            disabled={billingBusy}
            onPress={handleRestore}
          />
          {billingMsg ? (
            <Text variant="micro" color="textTertiary">
              {billingMsg}
            </Text>
          ) : null}
        </Card>
      </Section>

      <Section title={t('profile.privacyTitle')}>
        <Card style={styles.accountCard}>
          <View style={styles.row}>
            <ShieldCheck size={18} color={colors.secondary} />
            <Text variant="caption" color="textSecondary" style={styles.flex}>
              {t('profile.privacyLocal')}
            </Text>
          </View>
          <View style={styles.row}>
            <Sparkles size={18} color={isRealAiEnabled ? colors.primary : colors.textSecondary} />
            <Text variant="caption" color="textSecondary" style={styles.flex}>
              {isRealAiEnabled ? t('profile.aiReady') : t('profile.aiDemo')}
            </Text>
          </View>
        </Card>
      </Section>

      <Section title={t('profile.data')}>
        <Button label={t('profile.reset')} icon={Trash2} variant="danger" fullWidth onPress={() => setConfirmReset(true)} testID="profile-reset" />
      </Section>

      <Section title={t('profile.about')}>
        <Card style={styles.about}>
          <View style={styles.row}>
            <Info size={18} color={colors.textSecondary} />
            <Text variant="bodyStrong" style={styles.flex}>
              {t('app.name')}
            </Text>
            <Text variant="caption" color="textTertiary">
              {t('profile.version', { version: Constants.expoConfig?.version ?? '0.1.0' })}
            </Text>
          </View>
          <Text variant="caption" color="textSecondary">
            {t('app.unofficial')}
          </Text>
          <Text variant="caption" color="textSecondary">
            {t('profile.demoNotice')}
          </Text>
        </Card>
      </Section>

      <ConfirmDialog
        visible={confirmReset}
        title={t('profile.resetTitle')}
        body={t('profile.resetBody')}
        confirmLabel={t('profile.reset')}
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          resetAll();
        }}
      />
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="micro" color="textSecondary" upper>
        {title}
      </Text>
      {children}
    </View>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Info; label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Icon size={16} color={colors.textSecondary} />
      <Text variant="caption" color="textSecondary" style={styles.flex}>
        {label}
      </Text>
      <Text variant="caption">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  profileCard: { gap: space.md },
  divider: { height: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  section: { gap: space.sm },
  accountCard: { gap: space.md },
  about: { gap: space.sm },
});
