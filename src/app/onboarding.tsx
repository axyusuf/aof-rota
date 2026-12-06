import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DateField } from '@/components/forms/DateField';
import { MinutesField } from '@/components/forms/MinutesField';
import { RouteLine } from '@/components/route/RouteLine';
import { Button, Card, FormTextField, Screen, Text } from '@/components/ui';
import { parseDateInput } from '@/lib/date';
import { onboardingSchema, type OnboardingForm } from '@/schemas/forms';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [seedDemo, setSeedDemo] = useState(true);
  const { control, handleSubmit, formState } = useForm<OnboardingForm>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: { name: '', program: '', examLabel: 'Ara sınav', examDate: '', dailyGoal: '60' },
  });

  const onSubmit = handleSubmit((v) => {
    completeOnboarding({
      name: v.name,
      program: v.program,
      examLabel: v.examLabel || 'Sınav',
      examDate: v.examDate ? parseDateInput(v.examDate) : null,
      dailyGoalMinutes: Number(v.dailyGoal),
      seedDemo,
    });
    router.replace('/');
  });

  return (
    <Screen
      keyboard
      footer={
        <Button
          label={t('onboarding.submit')}
          iconRight={ArrowRight}
          onPress={onSubmit}
          loading={formState.isSubmitting}
          fullWidth
          testID="onboarding-submit"
        />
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
        <Text variant="title">{t('onboarding.title')}</Text>
        <Text variant="body" color="textSecondary">
          {t('onboarding.body')}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(500)} style={styles.form}>
        <FormTextField control={control} name="name" label={t('onboarding.nameLabel')} placeholder={t('onboarding.namePlaceholder')} autoComplete="given-name" autoFocus />
        <FormTextField control={control} name="program" label={t('onboarding.programLabel')} placeholder={t('onboarding.programPlaceholder')} optional />
        <FormTextField control={control} name="examLabel" label={t('onboarding.examLabelLabel')} placeholder={t('onboarding.examLabelPlaceholder')} optional />
        <DateField control={control} name="examDate" label={t('onboarding.examDateLabel')} hint={t('onboarding.examDateHint')} optional />
        <MinutesField control={control} name="dailyGoal" label={t('onboarding.goalLabel')} />

        <Card style={styles.demoRow}>
          <View style={styles.flex}>
            <Text variant="bodyStrong">{t('onboarding.seedDemoLabel')}</Text>
            <Text variant="caption" color="textSecondary">
              {t('onboarding.seedDemoHint')}
            </Text>
          </View>
          <Switch
            value={seedDemo}
            onValueChange={setSeedDemo}
            accessibilityLabel={t('onboarding.seedDemoLabel')}
            trackColor={{ true: colors.primary, false: colors.borderStrong }}
            thumbColor={colors.onPrimary}
          />
        </Card>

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
  form: { gap: space.xl },
  demoRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1, gap: space.xs },
});
