import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, CircleCheck, Plus, Target, Trash2, TriangleAlert } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { TaskRow } from '@/components/plan/TaskRow';
import { RouteLine } from '@/components/route/RouteLine';
import { Button, Card, ConfirmDialog, EmptyState, IconButton, ProgressBar, Screen, ScreenHeader, Text } from '@/components/ui';
import { useRouteStops, useToday } from '@/hooks/useStudyStats';
import { diffDays, formatDateLong, formatDateShort, weekdayShort } from '@/lib/date';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import type { DateKey, StudyTask } from '@/types/models';

export default function PlanScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { notice } = useLocalSearchParams<{ notice?: 'created' | 'overloaded' }>();
  const plan = useAppStore((s) => s.plan);
  const tasks = useAppStore((s) => s.tasks);
  const deletePlan = useAppStore((s) => s.deletePlan);
  const today = useToday();
  const route = useRouteStops(plan?.courseIds);
  const [confirm, setConfirm] = useState(false);
  const [showPast, setShowPast] = useState(false);

  const groups = useMemo(() => {
    const byDay = new Map<DateKey, StudyTask[]>();
    for (const task of tasks) byDay.set(task.date, [...(byDay.get(task.date) ?? []), task]);
    return [...byDay.entries()].sort(([a], [b]) => (a < b ? -1 : 1));
  }, [tasks]);

  if (!plan) {
    return (
      <Screen header={<ScreenHeader title={t('plan.title')} />}>
        <EmptyState
          icon={CalendarDays}
          title={t('plan.emptyTitle')}
          body={t('plan.emptyBody')}
          actionLabel={t('plan.setupTitle')}
          onAction={() => router.push('/plan/setup')}
        />
      </Screen>
    );
  }

  const done = tasks.filter((x) => x.done).length;
  const daysLeft = diffDays(today, plan.examDate);
  const past = groups.filter(([d]) => d < today);
  const todayGroup = groups.find(([d]) => d === today);
  const upcoming = groups.filter(([d]) => d > today);

  return (
    <Screen
      header={
        <ScreenHeader
          title={t('plan.title')}
          right={<IconButton icon={Trash2} label={t('plan.deleteTitle')} color={colors.textTertiary} onPress={() => setConfirm(true)} />}
        />
      }
    >
      {notice ? (
        <Card tone="primary" style={styles.notice}>
          {notice === 'overloaded' ? <TriangleAlert size={18} color={colors.warning} /> : <CircleCheck size={18} color={colors.success} />}
          <Text variant="caption" style={styles.flex}>
            {notice === 'overloaded' ? t('plan.overloaded') : t('plan.created')}
          </Text>
        </Card>
      ) : null}

      <Animated.View entering={FadeInDown.duration(400)}>
        <Card tone="elevated" style={styles.summary}>
          <Text variant="micro" color="textSecondary" upper>
            {formatDateLong(plan.examDate)}
          </Text>
          <Text variant="title">{t('plan.daysLeft', { count: Math.max(0, daysLeft) })}</Text>
          {plan.goal ? (
            <View style={styles.goal}>
              <Target size={16} color={colors.secondary} />
              <Text variant="caption" color="textSecondary" style={styles.flex}>
                {plan.goal}
              </Text>
            </View>
          ) : null}
          {route.total ? <RouteLine stops={route.stops} startLabel={t('common.today')} endLabel={formatDateShort(plan.examDate)} /> : null}
          <View style={styles.progressRow}>
            <View style={styles.flex}>
              <ProgressBar value={tasks.length ? (done / tasks.length) * 100 : 0} color={colors.secondary} />
            </View>
            <Text variant="caption" color="textSecondary" tabular>
              {t('plan.progress', { done, total: tasks.length })}
            </Text>
          </View>
          <Text variant="caption" color="textTertiary">
            {t('plan.summary', { days: groups.length, minutes: plan.dailyMinutes })}
          </Text>
        </Card>
      </Animated.View>

      <View style={styles.section}>
        <Text variant="heading">{t('plan.todayHeader')}</Text>
        {todayGroup ? (
          todayGroup[1].map((task) => <TaskRow key={task.id} task={task} />)
        ) : (
          <Card>
            <Text variant="caption" color="textSecondary">
              {t('home.noTasksToday')}
            </Text>
          </Card>
        )}
      </View>

      {upcoming.length ? (
        <View style={styles.section}>
          <Text variant="heading">{t('plan.upcoming')}</Text>
          {upcoming.map(([date, list]) => (
            <DayGroup key={date} date={date} tasks={list} />
          ))}
        </View>
      ) : null}

      {past.length ? (
        <View style={styles.section}>
          <Button
            label={`${t('plan.past')} (${past.length})`}
            variant="ghost"
            size="sm"
            onPress={() => setShowPast(!showPast)}
          />
          {showPast ? past.map(([date, list]) => <DayGroup key={date} date={date} tasks={list} />) : null}
        </View>
      ) : null}

      <Button label={t('plan.newPlan')} icon={Plus} variant="secondary" fullWidth onPress={() => router.push('/plan/setup')} />

      <ConfirmDialog
        visible={confirm}
        title={t('plan.deleteTitle')}
        body={t('plan.deleteBody')}
        confirmLabel={t('common.delete')}
        destructive
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          deletePlan();
          setConfirm(false);
        }}
      />
    </Screen>
  );
}

function DayGroup({ date, tasks }: { date: DateKey; tasks: StudyTask[] }) {
  const { t } = useTranslation();
  const minutes = tasks.reduce((s, x) => s + x.minutes, 0);
  const done = tasks.every((x) => x.done);
  return (
    <View style={styles.day}>
      <View style={styles.dayHead}>
        <Text variant="micro" color={done ? 'success' : 'textSecondary'} upper>
          {weekdayShort(date)} · {formatDateShort(date)}
        </Text>
        <Text variant="micro" color="textTertiary">
          {t('common.minutes', { count: minutes })}
        </Text>
      </View>
      {tasks.map((task) => (
        <TaskRow key={task.id} task={task} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  summary: { gap: space.md, padding: space.xl },
  goal: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  section: { gap: space.sm },
  day: { gap: space.sm, marginBottom: space.sm },
  dayHead: { flexDirection: 'row', justifyContent: 'space-between' },
});
