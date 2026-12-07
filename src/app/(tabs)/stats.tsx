import { router } from 'expo-router';
import { CircleCheck, Clock, Flame, Target, type LucideIcon } from 'lucide-react-native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { BarChart } from '@/components/charts/BarChart';
import { ChartCard } from '@/components/charts/ChartCard';
import { Heatmap } from '@/components/charts/Heatmap';
import { LineChart } from '@/components/charts/LineChart';
import { Button, Card, PageTitle, ProgressBar, Screen, Text } from '@/components/ui';
import { useToday } from '@/hooks/useStudyStats';
import { formatDateShort, toDateKey, weekdayShort } from '@/lib/date';
import { boxDistribution } from '@/lib/leitner';
import { activeDays, activityHeatmap, courseProgress, examTotals, minutesByDay, weakUnits } from '@/lib/stats';
import { computeStreak } from '@/lib/streak';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { boxRamp, radius, space, type ColorName } from '@/theme/tokens';

export default function StatsScreen() {
  const { t } = useTranslation();
  const { colors, accent, name } = useTheme();
  const sessions = useAppStore((s) => s.sessions);
  const tasks = useAppStore((s) => s.tasks);
  const attempts = useAppStore((s) => s.attempts);
  const courses = useAppStore((s) => s.courses);
  const completed = useAppStore((s) => s.completedUnits);
  const cards = useAppStore((s) => s.flashcards);
  const today = useToday();

  const week = useMemo(() => minutesByDay(sessions, today, 7), [sessions, today]);
  const weekTotal = week.reduce((s, d) => s + d.minutes, 0);
  const totalMinutes = useMemo(() => sessions.reduce((s, x) => s + x.minutes, 0), [sessions]);
  const exams = useMemo(() => examTotals(attempts), [attempts]);
  const streak = useMemo(() => computeStreak(activeDays(sessions, tasks), today), [sessions, tasks, today]);
  const trend = useMemo(
    () =>
      [...attempts]
        .sort((a, b) => (a.finishedAt < b.finishedAt ? -1 : 1))
        .slice(-10)
        .map((a) => ({ key: a.id, label: `${a.title} · ${formatDateShort(toDateKey(new Date(a.finishedAt)))}`, value: a.scorePct })),
    [attempts],
  );
  const boxes = boxDistribution(cards);
  const heatmap = useMemo(() => activityHeatmap(sessions, tasks, today, 84), [sessions, tasks, today]);
  const weak = useMemo(() => weakUnits(attempts, courses, 3), [attempts, courses]);
  const formatMinutes = (m: number) => (m >= 60 ? t('stats.hoursMinutes', { h: Math.floor(m / 60), m: m % 60 }) : t('common.minutes', { count: m }));

  return (
    <Screen>
      <PageTitle title={t('stats.title')} subtitle={t('stats.subtitle')} />

      <Animated.View entering={FadeInDown.duration(380)} style={styles.tiles}>
        <Tile icon={Clock} tone="primary" label={t('stats.totalMinutes')} value={formatMinutes(totalMinutes)} />
        <Tile icon={CircleCheck} tone="secondary" label={t('stats.solved')} value={String(exams.questions)} />
        <Tile icon={Target} tone="success" label={t('stats.accuracy')} value={exams.questions ? `%${exams.accuracy}` : '—'} />
        <Tile icon={Flame} tone="warning" label={t('stats.bestStreak')} value={t('common.days', { count: streak.best })} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).duration(380)}>
        <ChartCard
          title={t('stats.weekMinutes')}
          meta={t('stats.weekTotal', { count: weekTotal })}
          rows={week.map((d) => ({ label: `${weekdayShort(d.date)} ${formatDateShort(d.date)}`, value: t('common.minutes', { count: d.minutes }) }))}
        >
          <BarChart
            data={week.map((d) => ({ key: d.date, label: d.date === today ? t('common.today') : weekdayShort(d.date), value: d.minutes }))}
            color={colors.primary}
            formatValue={(v) => t('common.minutes', { count: v })}
            summaryLabel={`${t('stats.weekMinutes')}: ${week.map((d) => `${weekdayShort(d.date)} ${d.minutes}`).join(', ')}`}
          />
        </ChartCard>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(380)}>
        <ChartCard
          title={t('stats.scoreTrend')}
          meta={attempts.length ? t('stats.attempts', { count: attempts.length }) : undefined}
          rows={trend.map((p) => ({ label: p.label, value: `%${p.value}` }))}
        >
          {trend.length ? (
            <LineChart
              points={trend}
              color={colors.secondary}
              summaryLabel={`${t('stats.scoreTrend')}: ${trend.map((p) => `%${p.value}`).join(', ')}`}
            />
          ) : (
            <Text variant="caption" color="textSecondary">
              {t('stats.scoreTrendEmpty')}
            </Text>
          )}
        </ChartCard>
      </Animated.View>

      {courses.length ? (
        <Animated.View entering={FadeInDown.delay(180).duration(380)}>
          <ChartCard title={t('stats.courseProgress')}>
            <View style={styles.courseList}>
              {courses.map((c) => {
                const pct = courseProgress(c, completed);
                return (
                  <View key={c.id} style={styles.courseRow} accessible accessibilityLabel={`${c.name}: %${pct}`}>
                    <View style={styles.courseHead}>
                      <Text variant="caption" numberOfLines={1} style={styles.flex}>
                        {c.name}
                      </Text>
                      <Text variant="caption" color="textSecondary" tabular>
                        %{pct}
                      </Text>
                    </View>
                    <ProgressBar value={pct} color={accent(c.accent)} height={8} />
                  </View>
                );
              })}
            </View>
          </ChartCard>
        </Animated.View>
      ) : null}

      {cards.length ? (
        <Animated.View entering={FadeInDown.delay(240).duration(380)}>
          <ChartCard
            title={t('stats.cardMastery')}
            meta={t('stats.cardMasteryBody')}
            rows={([1, 2, 3, 4, 5] as const).map((b) => ({ label: t('cards.box', { box: b }), value: String(boxes[b]) }))}
          >
            <BarChart
              data={([1, 2, 3, 4, 5] as const).map((b) => ({ key: String(b), label: t('cards.box', { box: b }), value: boxes[b] }))}
              barColors={boxRamp[name]}
              height={120}
              summaryLabel={`${t('stats.cardMastery')}: ${([1, 2, 3, 4, 5] as const).map((b) => `${b}: ${boxes[b]}`).join(', ')}`}
            />
          </ChartCard>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(280).duration(380)}>
        <ChartCard title={t('stats.heatmapTitle')} meta={t('stats.heatmapMeta')}>
          <Heatmap
            cells={heatmap}
            summaryLabel={`${t('stats.heatmapTitle')}: ${heatmap.filter((c) => c.minutes > 0).length} aktif gün`}
          />
        </ChartCard>
      </Animated.View>

      {weak.length ? (
        <Animated.View entering={FadeInDown.delay(320).duration(380)}>
          <Card style={styles.weakCard}>
            <Text variant="heading">{t('stats.weakUnitsTitle')}</Text>
            <Text variant="caption" color="textSecondary">
              {t('stats.weakUnitsBody')}
            </Text>
            <View style={styles.courseList}>
              {weak.map((w) => (
                <View key={w.unitId} style={styles.weakRow}>
                  <View style={styles.flex}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {w.unitTitle}
                    </Text>
                    <Text variant="caption" color="warning">
                      {w.courseName} · {t('stats.weakUnitsAccuracy', { pct: w.accuracyPct, count: w.total })}
                    </Text>
                  </View>
                  <Button
                    label={t('stats.weakUnitsPractice')}
                    size="sm"
                    variant="secondary"
                    onPress={() => router.push(`/exam/setup?courseId=${w.courseId}&unitId=${w.unitId}&mode=practice`)}
                  />
                </View>
              ))}
            </View>
          </Card>
        </Animated.View>
      ) : null}

      {!sessions.length && !attempts.length ? (
        <Card tone="primary">
          <Text variant="bodyStrong">{t('stats.emptyTitle')}</Text>
          <Text variant="caption" color="textSecondary">
            {t('stats.emptyBody')}
          </Text>
        </Card>
      ) : null}
    </Screen>
  );
}

function Tile({ icon: Icon, tone, label, value }: { icon: LucideIcon; tone: 'primary' | 'secondary' | 'success' | 'warning'; label: string; value: string }) {
  const { colors } = useTheme();
  const muted = `${tone}Muted` as ColorName;
  return (
    <Card style={styles.tile}>
      <View style={[styles.tileIcon, { backgroundColor: colors[muted] }]}>
        <Icon size={18} color={colors[tone]} />
      </View>
      <Text variant="title" tabular numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text variant="micro" color="textSecondary" upper numberOfLines={1}>
        {label}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  tile: { flexBasis: '46%', flexGrow: 1, gap: space.xs },
  tileIcon: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  courseList: { gap: space.md },
  courseRow: { gap: space.xs },
  courseHead: { flexDirection: 'row', gap: space.sm },
  weakCard: { gap: space.sm },
  weakRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
