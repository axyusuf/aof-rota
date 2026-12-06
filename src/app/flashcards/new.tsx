import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Layers, X } from 'lucide-react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Chip, EmptyState, FormTextField, Screen, ScreenHeader, Text, translateError } from '@/components/ui';
import { flashcardSchema, type FlashcardForm } from '@/schemas/forms';
import { useAppStore } from '@/store';
import { space } from '@/theme/tokens';

export default function NewFlashcardScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ courseId?: string; unitId?: string }>();
  const courses = useAppStore((s) => s.courses);
  const addFlashcard = useAppStore((s) => s.addFlashcard);
  const { control, handleSubmit, setValue } = useForm<FlashcardForm>({
    resolver: zodResolver(flashcardSchema),
    defaultValues: { courseId: params.courseId ?? courses[0]?.id ?? '', unitId: params.unitId ?? '', front: '', back: '' },
  });
  const courseId = useWatch({ control, name: 'courseId' });
  const course = courses.find((c) => c.id === courseId);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/flashcards'));
  const onSubmit = handleSubmit((v) => {
    addFlashcard({ courseId: v.courseId, unitId: v.unitId || null, front: v.front, back: v.back });
    close();
  });

  if (!courses.length) {
    return (
      <Screen header={<ScreenHeader title={t('cards.create')} backIcon={X} onBack={close} />}>
        <EmptyState icon={Layers} title={t('courses.emptyTitle')} body={t('courses.emptyBody')} actionLabel={t('courses.add')} onAction={() => router.replace('/course/new')} />
      </Screen>
    );
  }

  return (
    <Screen
      keyboard
      header={<ScreenHeader title={t('cards.create')} backIcon={X} onBack={close} />}
      footer={<Button label={t('common.save')} icon={Check} onPress={onSubmit} fullWidth testID="card-save" />}
    >
      <View style={styles.form}>
        <Controller
          control={control}
          name="courseId"
          render={({ field, fieldState }) => (
            <View style={styles.group}>
              <Text variant="caption" color="textSecondary">
                {t('cards.course')}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {courses.map((c) => (
                  <Chip
                    key={c.id}
                    label={c.code}
                    selected={field.value === c.id}
                    onPress={() => {
                      field.onChange(c.id);
                      setValue('unitId', '');
                    }}
                  />
                ))}
              </ScrollView>
              {fieldState.error?.message ? (
                <Text variant="caption" color="danger">
                  {translateError(fieldState.error.message)}
                </Text>
              ) : null}
            </View>
          )}
        />
        {course?.units.length ? (
          <Controller
            control={control}
            name="unitId"
            render={({ field }) => (
              <View style={styles.group}>
                <Text variant="caption" color="textSecondary">
                  {t('cards.unit')}
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                  <Chip label={t('cards.noUnit')} selected={!field.value} onPress={() => field.onChange('')} />
                  {course.units.map((u) => (
                    <Chip key={u.id} label={`${u.order}. ${u.title}`} selected={field.value === u.id} onPress={() => field.onChange(u.id)} />
                  ))}
                </ScrollView>
              </View>
            )}
          />
        ) : null}
        <FormTextField control={control} name="front" label={t('cards.front')} placeholder={t('cards.frontPlaceholder')} />
        <FormTextField control={control} name="back" label={t('cards.back')} placeholder={t('cards.backPlaceholder')} multiline />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.xl },
  group: { gap: space.sm },
  chips: { gap: space.sm, paddingRight: space.lg },
});
