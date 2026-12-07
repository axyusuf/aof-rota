import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Check, Coffee, Pause, Play, RotateCcw, Timer } from 'lucide-react-native';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, Chip, ProgressRing, Screen, ScreenHeader, SegmentedControl, Text } from '@/components/ui';
import { formatClock } from '@/lib/date';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

const DURATIONS = { work: 25 * 60, break: 5 * 60 } as const;

export default function FocusScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const courses = useAppStore((s) => s.courses);
  const logFocusSession = useAppStore((s) => s.logFocusSession);

  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [courseId, setCourseId] = useState<string | null>(courses[0]?.id ?? null);
  const [remaining, setRemaining] = useState<number>(DURATIONS.work);
  const [running, setRunning] = useState(false);
  const [doneBanner, setDoneBanner] = useState<string | null>(null);

  const totalSec = DURATIONS[mode];
  const progress = Math.round(((totalSec - remaining) / totalSec) * 100);

  const finishCycle = () => {
    setRunning(false);
    if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (mode === 'work') {
      const elapsedMin = Math.max(1, Math.round((totalSec - remaining) / 60) || 25);
      logFocusSession({ courseId, minutes: elapsedMin });
      setDoneBanner(t('focus.completedMsg', { minutes: elapsedMin }));
    }
    setRemaining(totalSec);
  };

  const onTick = useEffectEvent(() => {
    setRemaining((prev) => {
      if (prev <= 1) {
        finishCycle();
        return totalSec;
      }
      return prev - 1;
    });
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => onTick(), 1000);
    return () => clearInterval(id);
  }, [running]);

  const switchMode = (next: 'work' | 'break') => {
    setRunning(false);
    setMode(next);
    setRemaining(DURATIONS[next]);
    setDoneBanner(null);
  };

  const reset = () => {
    setRunning(false);
    setRemaining(totalSec);
  };

  const elapsedMin = Math.floor((totalSec - remaining) / 60);

  return (
    <Screen
      header={<ScreenHeader title={t('focus.title')} subtitle={t('focus.subtitle')} />}
      footer={
        <View style={styles.footer}>
          <Button
            label={t('focus.reset')}
            icon={RotateCcw}
            variant="secondary"
            onPress={reset}
            style={styles.flex}
            fullWidth
          />
          <Button
            label={running ? t('focus.pause') : remaining < totalSec ? t('focus.resume') : t('focus.start')}
            icon={running ? Pause : Play}
            onPress={() => {
              setDoneBanner(null);
              setRunning((r) => !r);
            }}
            style={styles.flex}
            fullWidth
          />
        </View>
      }
    >
      <SegmentedControl
        options={[
          { value: 'work', label: t('focus.work') },
          { value: 'break', label: t('focus.shortBreak') },
        ]}
        value={mode}
        onChange={switchMode}
      />

      {doneBanner ? (
        <Card tone="primary" style={styles.banner}>
          <Check size={18} color={colors.primary} />
          <Text variant="bodyStrong" style={styles.flex}>
            {doneBanner}
          </Text>
          <Button label={t('exam.done')} size="sm" variant="ghost" onPress={() => router.back()} />
        </Card>
      ) : null}

      <View style={styles.ringWrap}>
        <ProgressRing
          value={progress}
          size={210}
          stroke={14}
          color={mode === 'work' ? colors.primary : colors.secondary}
        >
          {mode === 'work' ? <Timer size={22} color={colors.primary} /> : <Coffee size={22} color={colors.secondary} />}
          <Text variant="monoLarge" style={styles.clock} tabular>
            {formatClock(remaining)}
          </Text>
        </ProgressRing>
      </View>

      {mode === 'work' && elapsedMin >= 1 ? (
        <Button
          label={`${t('focus.completeNow')} (${elapsedMin} dk)`}
          icon={Check}
          variant="secondary"
          onPress={finishCycle}
          fullWidth
        />
      ) : null}

      {courses.length > 0 && mode === 'work' ? (
        <View style={styles.section}>
          <Text variant="caption" color="textSecondary">
            {t('focus.courseLabel')}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Chip label={t('focus.noCourse')} selected={courseId === null} onPress={() => setCourseId(null)} />
            {courses.map((c) => (
              <Chip key={c.id} label={c.code} selected={courseId === c.id} onPress={() => setCourseId(c.id)} />
            ))}
          </ScrollView>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footer: { flexDirection: 'row', gap: space.md },
  ringWrap: { alignItems: 'center', paddingVertical: space.xl },
  clock: { fontSize: 38, lineHeight: 44, marginTop: space.xs },
  banner: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  section: { gap: space.sm },
  chips: { gap: space.sm, paddingRight: space.lg },
});
