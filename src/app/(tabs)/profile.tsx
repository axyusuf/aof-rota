import Constants from 'expo-constants';
import { router } from 'expo-router';
import { CalendarDays, Cloud, CloudOff, Globe, Info, LogOut, Pencil, Target, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, Card, ConfirmDialog, PageTitle, Screen, SegmentedControl, Text } from '@/components/ui';
import { formatDateLong } from '@/lib/date';
import { signOut, useAuthSession } from '@/services/supabase/auth';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { ThemeMode } from '@/types/models';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const profile = useAppStore((s) => s.profile);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const resetAll = useAppStore((s) => s.resetAll);
  const courses = useAppStore((s) => s.courses.length);
  const cards = useAppStore((s) => s.flashcards.length);
  const attempts = useAppStore((s) => s.attempts.length);
  const auth = useAuthSession();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!profile) return null;

  return (
    <Screen>
      <PageTitle title={t('profile.title')} />

      <Card style={styles.profileCard}>
        <View style={styles.profileHead}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text variant="title" style={{ color: colors.onPrimary }}>
              {profile.name.charAt(0).toLocaleUpperCase('tr-TR')}
            </Text>
          </View>
          <View style={styles.flex}>
            <Text variant="heading" numberOfLines={1}>
              {profile.name}
            </Text>
            {profile.program ? (
              <Text variant="caption" color="textSecondary" numberOfLines={1}>
                {profile.program}
              </Text>
            ) : null}
            <Text variant="micro" color="textTertiary">
              {t('profile.stats', { courses, cards, attempts })}
            </Text>
          </View>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <InfoRow icon={CalendarDays} label={profile.examLabel || t('profile.examLabel')} value={profile.examDate ? formatDateLong(profile.examDate) : '—'} />
        <InfoRow icon={Target} label={t('profile.dailyGoal')} value={t('common.minutes', { count: profile.dailyGoalMinutes })} />
        <Button label={t('profile.edit')} icon={Pencil} variant="secondary" size="sm" onPress={() => router.push('/profile/edit')} />
      </Card>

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

      <Section title={t('profile.account')}>
        <Card style={styles.accountCard}>
          <View style={styles.row}>
            {auth.status === 'signedIn' ? <Cloud size={18} color={colors.secondary} /> : <CloudOff size={18} color={colors.textSecondary} />}
            <Text variant="caption" color="textSecondary" style={styles.flex}>
              {auth.status === 'signedIn'
                ? t('profile.signedInAs', { email: auth.session?.user.email ?? '' })
                : auth.status === 'disabled'
                  ? `${t('profile.accountLocal')} ${t('profile.accountCloudOff')}`
                  : t('profile.accountLocal')}
            </Text>
          </View>
          {auth.status === 'signedIn' ? (
            <Button label={t('profile.signOut')} icon={LogOut} variant="secondary" size="sm" onPress={() => void signOut()} />
          ) : auth.status === 'signedOut' ? (
            <Button label={t('profile.signIn')} size="sm" onPress={() => router.push('/account')} />
          ) : null}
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
  profileHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  divider: { height: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  section: { gap: space.sm },
  accountCard: { gap: space.md },
  about: { gap: space.sm },
});
