import { router } from 'expo-router';
import { Layers, Library, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { CourseCard } from '@/components/courses/CourseCard';
import { Button, ConfirmDialog, EmptyState, IconButton, PageTitle, Screen, Text } from '@/components/ui';
import { useDueCards } from '@/hooks/useStudyStats';
import { useAppStore } from '@/store';
import { space } from '@/theme/tokens';
import type { Course } from '@/types/models';

export default function CoursesScreen() {
  const { t } = useTranslation();
  const courses = useAppStore((s) => s.courses);
  const deleteCourse = useAppStore((s) => s.deleteCourse);
  const due = useDueCards();
  const [pendingDelete, setPendingDelete] = useState<Course | null>(null);

  return (
    <Screen>
      <PageTitle
        title={t('courses.title')}
        subtitle={t('courses.subtitle', { count: courses.length })}
        right={<IconButton icon={Plus} label={t('courses.add')} variant="tinted" onPress={() => router.push('/course/new')} />}
      />

      <Button
        label={`${t('cards.title')} · ${t('cards.dueCount', { count: due.length })}`}
        icon={Layers}
        variant="secondary"
        fullWidth
        onPress={() => router.push('/flashcards')}
      />

      {courses.length === 0 ? (
        <EmptyState
          icon={Library}
          title={t('courses.emptyTitle')}
          body={t('courses.emptyBody')}
          actionLabel={t('courses.add')}
          onAction={() => router.push('/course/new')}
        />
      ) : (
        <View style={styles.list}>
          {courses.map((c, i) => (
            <Animated.View key={c.id} entering={FadeInDown.delay(50 * i).duration(380)} layout={LinearTransition}>
              <CourseCard course={c} onDelete={() => setPendingDelete(c)} />
            </Animated.View>
          ))}
        </View>
      )}

      <Text variant="caption" color="textTertiary">
        {t('profile.demoNotice')}
      </Text>

      <ConfirmDialog
        visible={pendingDelete !== null}
        title={t('courses.deleteTitle', { name: pendingDelete?.name ?? '' })}
        body={t('courses.deleteBody')}
        confirmLabel={t('common.delete')}
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteCourse(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
});
