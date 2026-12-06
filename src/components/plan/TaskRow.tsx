import * as Haptics from 'expo-haptics';
import { router, type Href } from 'expo-router';
import { BookOpen, Check, ChevronRight, ClipboardCheck, Layers, RotateCcw, Timer, type LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Platform, StyleSheet, View } from 'react-native';

import { PressableScale, Text } from '@/components/ui';
import { taskHref } from '@/hooks/useStudyStats';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { StudyTask, TaskType } from '@/types/models';

const ICONS: Record<TaskType, LucideIcon> = {
  read: BookOpen,
  unitTest: ClipboardCheck,
  flashcards: Layers,
  mockExam: Timer,
  review: RotateCcw,
};

export function useTaskTitle() {
  const { t } = useTranslation();
  const courses = useAppStore((s) => s.courses);
  return (task: StudyTask) => {
    const course = courses.find((c) => c.id === task.courseId);
    const unit = course?.units.find((u) => u.id === task.unitId);
    return {
      title: t(`plan.taskTypes.${task.type}`, { unit: unit?.title ?? '' }),
      course,
    };
  };
}

export function TaskRow({ task }: { task: StudyTask }) {
  const { t } = useTranslation();
  const { colors, accent } = useTheme();
  const setTaskDone = useAppStore((s) => s.setTaskDone);
  const describe = useTaskTitle();
  const { title, course } = describe(task);
  const Icon = ICONS[task.type];

  return (
    <View style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <PressableScale
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.done }}
        aria-checked={task.done}
        accessibilityLabel={title}
        hitSlop={8}
        onPress={() => {
          if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setTaskDone(task.id, !task.done);
        }}
        style={[
          styles.check,
          task.done
            ? { backgroundColor: colors.secondary, borderColor: colors.secondary }
            : { borderColor: colors.borderStrong },
        ]}
        testID={`task-check-${task.id}`}
      >
        {task.done ? <Check size={14} color={colors.background} strokeWidth={3.5} /> : null}
      </PressableScale>
      <PressableScale
        style={styles.body}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${t('plan.openTask')}`}
        onPress={() => router.push(taskHref(task) as Href)}
        pressedScale={0.985}
      >
        <View style={styles.text}>
          <Text
            variant="bodyStrong"
            numberOfLines={2}
            color={task.done ? 'textTertiary' : 'text'}
            style={task.done && styles.doneText}
          >
            {title}
          </Text>
          <View style={styles.meta}>
            <Icon size={13} color={course ? accent(course.accent) : colors.textSecondary} strokeWidth={2.2} />
            <Text variant="caption" color="textSecondary" numberOfLines={1}>
              {course ? `${course.code} · ` : ''}
              {t('common.minutes', { count: task.minutes })}
            </Text>
          </View>
        </View>
        <ChevronRight size={18} color={colors.textTertiary} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingLeft: space.md,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: space.md, gap: space.sm },
  text: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  doneText: { textDecorationLine: 'line-through' },
});
