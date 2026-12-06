import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Chip, FormTextField, Screen, ScreenHeader, Text } from '@/components/ui';
import { useCourse } from '@/hooks/useStudyStats';
import { noteSchema, type NoteForm } from '@/schemas/forms';
import { useAppStore } from '@/store';
import { space } from '@/theme/tokens';

export default function NoteScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ id: string; noteId?: string; unitId?: string }>();
  const course = useCourse(params.id);
  const existing = useAppStore((s) => s.notes.find((n) => n.id === params.noteId));
  const addNote = useAppStore((s) => s.addNote);
  const updateNote = useAppStore((s) => s.updateNote);
  const [unitId, setUnitId] = useState<string | null>(existing?.unitId ?? params.unitId ?? null);
  const { control, handleSubmit } = useForm<NoteForm>({
    resolver: zodResolver(noteSchema),
    defaultValues: { title: existing?.title ?? '', body: existing?.body ?? '' },
  });

  const close = () => (router.canGoBack() ? router.back() : router.replace(`/course/${params.id}`));
  const onSubmit = handleSubmit((v) => {
    if (!course) return;
    if (existing) updateNote(existing.id, v);
    else addNote({ courseId: course.id, unitId, title: v.title, body: v.body });
    close();
  });

  return (
    <Screen
      keyboard
      header={<ScreenHeader title={existing ? t('course.noteEdit') : t('course.noteAdd')} subtitle={course?.code} backIcon={X} onBack={close} />}
      footer={<Button label={t('common.save')} icon={Check} onPress={onSubmit} fullWidth testID="note-save" />}
    >
      <View style={styles.form}>
        {course && !existing ? (
          <View style={styles.units}>
            <Text variant="caption" color="textSecondary">
              {t('cards.unit')}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label={t('cards.noUnit')} selected={unitId === null} onPress={() => setUnitId(null)} />
              {course.units.map((u) => (
                <Chip key={u.id} label={`${u.order}. ${u.title}`} selected={unitId === u.id} onPress={() => setUnitId(u.id)} />
              ))}
            </ScrollView>
          </View>
        ) : null}
        <FormTextField control={control} name="title" label={t('course.noteTitle')} autoFocus={!existing} />
        <FormTextField control={control} name="body" label={t('course.noteBody')} placeholder={t('course.notePlaceholder')} multiline />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.xl },
  units: { gap: space.sm },
  chips: { gap: space.sm },
});
