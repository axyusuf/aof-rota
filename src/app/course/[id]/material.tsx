import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, FormTextField, Screen, ScreenHeader, SegmentedControl, Text } from '@/components/ui';
import { useCourse } from '@/hooks/useStudyStats';
import { materialSchema, type MaterialForm } from '@/schemas/forms';
import { useAppStore } from '@/store';
import { space } from '@/theme/tokens';
import type { MaterialKind } from '@/types/models';

export default function MaterialScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const course = useCourse(id);
  const addMaterial = useAppStore((s) => s.addMaterial);
  const { control, handleSubmit } = useForm<MaterialForm>({
    resolver: zodResolver(materialSchema),
    defaultValues: { title: '', url: 'https://', kind: 'link' },
  });

  const close = () => (router.canGoBack() ? router.back() : router.replace(`/course/${id}`));
  const onSubmit = handleSubmit((v) => {
    if (!course) return;
    addMaterial({ courseId: course.id, ...v });
    close();
  });

  return (
    <Screen
      keyboard
      header={<ScreenHeader title={t('course.materialAdd')} subtitle={course?.code} backIcon={X} onBack={close} />}
      footer={<Button label={t('common.save')} icon={Check} onPress={onSubmit} fullWidth testID="material-save" />}
    >
      <View style={styles.form}>
        <FormTextField control={control} name="title" label={t('course.materialTitle')} autoFocus />
        <FormTextField
          control={control}
          name="url"
          label={t('course.materialUrl')}
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Controller
          control={control}
          name="kind"
          render={({ field }) => (
            <View style={styles.kind}>
              <Text variant="caption" color="textSecondary">
                {t('course.materialKind')}
              </Text>
              <SegmentedControl<MaterialKind>
                value={field.value}
                onChange={field.onChange}
                options={(['link', 'pdf', 'video'] as const).map((k) => ({ value: k, label: t(`course.materialKinds.${k}`) }))}
              />
            </View>
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.xl },
  kind: { gap: space.sm },
});
