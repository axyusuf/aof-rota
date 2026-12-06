import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { DateField } from '@/components/forms/DateField';
import { MinutesField } from '@/components/forms/MinutesField';
import { Button, Card, Chip, EmptyState, FormTextField, Screen, ScreenHeader, Text, translateError } from '@/components/ui';
import { formatDateInput, parseDateInput } from '@/lib/date';
import { PlanError } from '@/lib/planGenerator';
import { planSchema, type PlanForm } from '@/schemas/forms';
import { useAppStore } from '@/store';
import { space } from '@/theme/tokens';

export default function PlanSetupScreen() {
  const { t } = useTranslation();
  const courses = useAppStore((s) => s.courses);
  const profile = useAppStore((s) => s.profile);
  const plan = useAppStore((s) => s.plan);
  const createPlan = useAppStore((s) => s.createPlan);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<PlanForm>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      examDate: profile?.examDate ? formatDateInput(profile.examDate) : '',
      courseIds: plan?.courseIds ?? courses.map((c) => c.id),
      dailyMinutes: String(plan?.dailyMinutes ?? profile?.dailyGoalMinutes ?? 60),
      goal: plan?.goal ?? '',
    },
  });

  const onSubmit = handleSubmit((v) => {
    const examDate = parseDateInput(v.examDate);
    if (!examDate) return;
    try {
      const { overloaded } = createPlan({ examDate, courseIds: v.courseIds, dailyMinutes: Number(v.dailyMinutes), goal: v.goal });
      router.replace(overloaded ? '/plan?notice=overloaded' : '/plan?notice=created');
    } catch (e) {
      setError(e instanceof PlanError ? t(`plan.errors.${e.code}`) : t('errors.generic'));
    }
  });

  if (!courses.length) {
    return (
      <Screen header={<ScreenHeader title={t('plan.setupTitle')} />}>
        <EmptyState icon={Sparkles} title={t('courses.emptyTitle')} body={t('courses.emptyBody')} actionLabel={t('courses.add')} onAction={() => router.replace('/course/new')} />
      </Screen>
    );
  }

  return (
    <Screen
      keyboard
      header={<ScreenHeader />}
      footer={<Button label={t('plan.generate')} icon={Sparkles} onPress={onSubmit} fullWidth testID="plan-generate" />}
    >
      <View style={styles.intro}>
        <Text variant="title">{t('plan.setupTitle')}</Text>
        <Text variant="body" color="textSecondary">
          {t('plan.setupBody')}
        </Text>
      </View>

      <View style={styles.form}>
        <DateField control={control} name="examDate" label={t('plan.examDate')} />

        <Controller
          control={control}
          name="courseIds"
          render={({ field, fieldState }) => (
            <View style={styles.group}>
              <Text variant="caption" color="textSecondary">
                {t('plan.courses')}
              </Text>
              <View style={styles.chips}>
                {courses.map((c) => {
                  const selected = field.value.includes(c.id);
                  return (
                    <Chip
                      key={c.id}
                      label={`${c.code} · ${c.name}`}
                      selected={selected}
                      onPress={() => field.onChange(selected ? field.value.filter((id) => id !== c.id) : [...field.value, c.id])}
                    />
                  );
                })}
              </View>
              {fieldState.error?.message ? (
                <Text variant="caption" color="danger">
                  {translateError(fieldState.error.message)}
                </Text>
              ) : null}
            </View>
          )}
        />

        <MinutesField control={control} name="dailyMinutes" label={t('plan.dailyMinutes')} />
        <FormTextField control={control} name="goal" label={t('plan.goal')} placeholder={t('plan.goalPlaceholder')} optional />

        {plan ? (
          <Text variant="caption" color="textTertiary">
            {t('plan.replaceNote')}
          </Text>
        ) : null}
        {error ? (
          <Card style={styles.error}>
            <Text variant="caption" color="danger">
              {error}
            </Text>
          </Card>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: space.xs },
  form: { gap: space.xl },
  group: { gap: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  error: { paddingVertical: space.md },
});
