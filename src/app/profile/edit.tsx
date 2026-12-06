import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { DateField } from '@/components/forms/DateField';
import { MinutesField } from '@/components/forms/MinutesField';
import { Button, FormTextField, Screen, ScreenHeader } from '@/components/ui';
import { formatDateInput, parseDateInput } from '@/lib/date';
import { profileSchema, type ProfileForm } from '@/schemas/forms';
import { useAppStore } from '@/store';
import { space } from '@/theme/tokens';

export default function ProfileEditScreen() {
  const { t } = useTranslation();
  const profile = useAppStore((s) => s.profile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const { control, handleSubmit } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile?.name ?? '',
      program: profile?.program ?? '',
      examLabel: profile?.examLabel ?? '',
      examDate: profile?.examDate ? formatDateInput(profile.examDate) : '',
      dailyGoal: String(profile?.dailyGoalMinutes ?? 60),
    },
  });

  const close = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  const onSubmit = handleSubmit((v) => {
    updateProfile({
      name: v.name.trim(),
      program: v.program.trim(),
      examLabel: v.examLabel.trim(),
      examDate: v.examDate ? parseDateInput(v.examDate) : null,
      dailyGoalMinutes: Number(v.dailyGoal),
    });
    close();
  });

  return (
    <Screen
      keyboard
      header={<ScreenHeader title={t('profile.edit')} backIcon={X} onBack={close} />}
      footer={<Button label={t('common.save')} icon={Check} onPress={onSubmit} fullWidth testID="profile-save" />}
    >
      <View style={styles.form}>
        <FormTextField control={control} name="name" label={t('profile.name')} />
        <FormTextField control={control} name="program" label={t('profile.program')} optional />
        <FormTextField control={control} name="examLabel" label={t('profile.examLabel')} optional />
        <DateField control={control} name="examDate" label={t('profile.examDate')} hint={t('onboarding.examDateHint')} optional />
        <MinutesField control={control} name="dailyGoal" label={t('profile.dailyGoal')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.xl },
});
