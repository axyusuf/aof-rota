import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CatalogPicker } from '@/components/courses/CatalogPicker';
import { RouteLine } from '@/components/route/RouteLine';
import { Button, Screen, Text } from '@/components/ui';
import { useAppStore } from '@/store';
import { space } from '@/theme/tokens';

/**
 * First launch. No sign-up and no personal questions: the student only picks the courses they
 * take. Exam date and daily goal stay optional and can be set later from Profile.
 */
export default function OnboardingScreen() {
  const { t } = useTranslation();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [selected, setSelected] = useState<string[]>([]);
  const [semesterByCode, setSemesterByCode] = useState<Record<string, number | null>>({});

  const toggle = (code: string, semester: number | null) => {
    setSelected((prev) => (prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code]));
    if (semester != null) setSemesterByCode((prev) => ({ ...prev, [code]: semester }));
  };

  const toggleMany = (codes: string[], select: boolean, semester: number | null) => {
    setSelected((prev) => {
      const set = new Set(prev);
      for (const c of codes) {
        if (select) set.add(c);
        else set.delete(c);
      }
      return [...set];
    });
    if (select && semester != null) {
      setSemesterByCode((prev) => {
        const next = { ...prev };
        for (const c of codes) next[c] = semester;
        return next;
      });
    }
  };

  const start = (ids: string[]) => {
    completeOnboarding(ids, semesterByCode);
    router.replace('/');
  };

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          <Button
            label={selected.length ? t('onboarding.startCount', { count: selected.length }) : t('onboarding.start')}
            iconRight={ArrowRight}
            onPress={() => start(selected)}
            disabled={!selected.length}
            fullWidth
            testID="onboarding-start"
          />
          <Button label={t('onboarding.skip')} variant="ghost" size="sm" onPress={() => start([])} style={styles.skip} testID="onboarding-skip" />
        </View>
      }
    >
      <Animated.View entering={FadeInDown.duration(500)} style={styles.hero}>
        <Text variant="micro" color="secondary" upper>
          {t('onboarding.eyebrow')}
        </Text>
        <Text variant="display" style={styles.brand}>
          {t('app.name')}
        </Text>
        <RouteLine stops={['done', 'done', 'current', 'todo', 'todo', 'todo']} startLabel={t('common.today')} endLabel="Sınav" />
        <Text variant="title" accessibilityRole="header">
          {t('onboarding.title')}
        </Text>
        <Text variant="body" color="textSecondary">
          {t('onboarding.body')}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(500)} style={styles.list}>
        <View style={styles.listHead}>
          <Text variant="caption" color="textSecondary">
            {t('onboarding.selected', { count: selected.length })}
          </Text>
          {selected.length > 0 ? (
            <Button label={t('onboarding.clearAll')} variant="ghost" size="sm" onPress={() => setSelected([])} />
          ) : null}
        </View>
        <CatalogPicker
          mode="select"
          selected={selected}
          onToggle={toggle}
          onToggleMany={toggleMany}
        />
        <Text variant="caption" color="textTertiary">
          {t('onboarding.customHint')}
        </Text>
        <Text variant="caption" color="textTertiary">
          {t('app.unofficial')}
        </Text>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: space.md, paddingTop: space.xl },
  brand: { fontSize: 44, lineHeight: 52, letterSpacing: -1 },
  list: { gap: space.md },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footer: { gap: space.xs },
  skip: { alignSelf: 'center' },
});
