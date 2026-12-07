import { router } from 'expo-router';
import {
  CalendarPlus,
  ClipboardCheck,
  Flame,
  Layers,
  ListChecks,
  NotebookPen,
  Sparkles,
  Timer,
  TriangleAlert,
  Trophy,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { CourseCard } from '@/components/courses/CourseCard';
import { TaskRow } from '@/components/plan/TaskRow';
import { RouteLine } from '@/components/route/RouteLine';
import { Button, Card, EmptyState, PressableScale, ProgressRing, SectionHeader, Screen, StreakPill, Text } from '@/components/ui';
import { useNextExam, useRouteStops, useTodayProgress } from '@/hooks/useStudyStats';
import { formatDateShort } from '@/lib/date';
import { shuffle } from '@/lib/examScoring';
import { recentAverage } from '@/lib/stats';
import { fetchQuestions } from '@/services/content';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

function greetingKey(): 'home.greetingMorning' | 'home.greetingDay' | 'home.greetingEvening' {
  const h = new Date().getHours();
  if (h < 12) return 'home.greetingMorning';
  if (h < 18) return 'home.greetingDay';
  return 'home.greetingEvening';
}

const enter = (i: number) => FadeInDown.delay(60 * i).duration(420);

export default function HomeScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const courses = useAppStore((s) => s.courses);
  const plan = useAppStore((s) => s.plan);
  const attempts = useAppStore((s) => s.attempts);
  const completed = useAppStore((s) => s.completedUnits);
  const wrongQuestions = useAppStore((s) => s.wrongQuestions);
  const startExam = useAppStore((s) => s.startExam);
  const exam = useNextExam();
  const route = useRouteStops(plan?.courseIds);
  const { minutes, goal, todayTasks, tasksDone, streak } = useTodayProgress();

  const wrongList = Object.values(wrongQuestions);
  const inProgress = courses.filter((c) => c.units.some((u) => !completed[u.id]));
  const avg = recentAverage(attempts);
  const goalPct = goal ? Math.min(100, Math.round((minutes / goal) * 100)) : 0;

  const startRescueTest = async () => {
    if (!wrongList.length) return;
    const sorted = [...wrongList].sort((a, b) => b.wrongCount - a.wrongCount);
    const weakUnitIds = new Set(sorted.map((w) => w.question.unitId));
    const firstCourseId = sorted[0]?.question.courseId ?? null;
    const bankPool = await fetchQuestions({ courseId: firstCourseId });
    const relatedFromBank = bankPool.filter((q) => weakUnitIds.has(q.unitId));
    const merged = Array.from(
      new Map([...sorted.map((w) => w.question), ...relatedFromBank].map((q) => [q.id, q])).values(),
    );
    const questions = shuffle(merged).slice(0, 5);
    if (!questions.length) return;
    startExam({
      title: 'Hata Avcısı · Kurtarma Testi',
      mode: 'mistakes',
      courseId: firstCourseId,
      unitId: sorted[0]?.question.unitId ?? null,
      questions,
      timeLimitSec: 0,
    });
    router.push('/exam/run');
  };

  return (
    <Screen>
      {/* Greeting */}
      <Animated.View entering={enter(0)} style={styles.header}>
        <View style={styles.flex}>
          <Text variant="title" numberOfLines={1}>
            {t(greetingKey())}
          </Text>
          <Text variant="caption" color="textSecondary" numberOfLines={1}>
            {t('app.slogan')}
          </Text>
        </View>
        <StreakPill />
      </Animated.View>

      {/* Exam route — the signature card */}
      <Animated.View entering={enter(1)}>
        <Card tone="elevated" style={styles.routeCard} testID="home-route">
          <Text variant="micro" color="textSecondary" upper>
            {t('home.routeTitle')}
          </Text>
          {exam ? (
            <View style={styles.countdownRow}>
              {exam.daysLeft > 0 ? (
                <>
                  <Text variant="monoLarge" style={styles.bigNumber} tabular>
                    {exam.daysLeft}
                  </Text>
                  <View style={styles.flex}>
                    <Text variant="bodyStrong">{t('home.daysLeftLabel')}</Text>
                    <Text variant="caption" color="textSecondary" numberOfLines={1}>
                      {exam.label} · {formatDateShort(exam.date)}
                    </Text>
                  </View>
                </>
              ) : (
                <Text variant="heading">
                  {exam.daysLeft === 0 ? t('home.countdownToday', { label: exam.label }) : t('home.countdownPassed')}
                </Text>
              )}
            </View>
          ) : (
            <PressableScale onPress={() => router.push('/profile/edit')} accessibilityRole="button" style={styles.noExam}>
              <CalendarPlus size={20} color={colors.primary} />
              <View style={styles.flex}>
                <Text variant="bodyStrong" color="primary">
                  {t('home.noExamDate')}
                </Text>
                <Text variant="caption" color="textSecondary">
                  {t('home.noExamDateBody')}
                </Text>
              </View>
            </PressableScale>
          )}
          {route.total > 0 ? (
            <>
              <RouteLine
                stops={route.stops}
                startLabel={t('common.today')}
                endLabel={exam ? formatDateShort(exam.date) : 'Sınav'}
              />
              <Text variant="caption" color="textSecondary">
                {t('home.routeUnits', { done: route.done, total: route.total })}
              </Text>
            </>
          ) : (
            <View style={styles.routeEmpty}>
              <Text variant="caption" color="textSecondary" style={styles.flex}>
                {t('home.routeEmpty')}
              </Text>
              <Button label={t('courses.add')} size="sm" onPress={() => router.push('/course/new')} />
            </View>
          )}
        </Card>
      </Animated.View>

      {/* Today at a glance */}
      <Animated.View entering={enter(2)} style={styles.tiles}>
        <Card style={styles.tile}>
          <ProgressRing value={goalPct} size={44} stroke={5} color={colors.secondary} />
          <Text variant="micro" color="textSecondary" upper>
            {t('home.goal')}
          </Text>
          <Text variant="bodyStrong" tabular numberOfLines={1}>
            {t('home.goalValue', { done: minutes, goal })}
          </Text>
        </Card>
        <Card style={styles.tile}>
          <View style={[styles.tileIcon, { backgroundColor: colors.primaryMuted }]}>
            <ListChecks size={20} color={colors.primary} />
          </View>
          <Text variant="micro" color="textSecondary" upper>
            {t('home.tasks')}
          </Text>
          <Text variant="bodyStrong" tabular>
            {t('home.tasksValue', { done: tasksDone, total: todayTasks.length })}
          </Text>
        </Card>
        <Card style={styles.tile}>
          <View style={[styles.tileIcon, { backgroundColor: colors.warningMuted }]}>
            <Flame size={20} color={colors.warning} />
          </View>
          <Text variant="micro" color="textSecondary" upper>
            {t('home.streak')}
          </Text>
          <Text variant="bodyStrong" tabular>
            {t('home.streakValue', { count: streak.current })}
          </Text>
        </Card>
      </Animated.View>
      {!streak.activeToday && streak.current > 0 ? (
        <Text variant="caption" color="warning" style={styles.streakHint}>
          {t('home.streakHintKeep')}
        </Text>
      ) : null}

      {/* Hata Avcısı — Weak Topic Rescue */}
      {wrongList.length > 0 ? (
        <Animated.View entering={enter(2)}>
          <Card tone="elevated" style={[styles.rescueCard, { borderColor: `${colors.warning}66`, borderWidth: 1 }]}>
            <View style={styles.rescueHead}>
              <View style={[styles.tileIcon, { backgroundColor: colors.warningMuted }]}>
                <TriangleAlert size={20} color={colors.warning} />
              </View>
              <View style={styles.flex}>
                <Text variant="micro" color="warning" upper>
                  Hata Avcısı · {wrongList.length} kayıtlı hata
                </Text>
                <Text variant="bodyStrong">Zayıf Olduğun Konulardan 5 Soruluk Kurtarma Testi</Text>
              </View>
            </View>
            <Button
              label="Kurtarma Testini Başlat"
              icon={Sparkles}
              onPress={() => void startRescueTest()}
              fullWidth
            />
          </Card>
        </Animated.View>
      ) : null}

      {/* Today's plan */}
      <Animated.View entering={enter(3)} style={styles.section}>
        <SectionHeader
          title={t('home.todayPlan')}
          actionLabel={plan ? t('common.seeAll') : undefined}
          onAction={() => router.push('/plan')}
        />
        {!plan ? (
          <EmptyState
            icon={ListChecks}
            title={t('home.noPlanTitle')}
            body={t('home.noPlanBody')}
            actionLabel={t('home.createPlan')}
            onAction={() => router.push('/plan/setup')}
            compact
          />
        ) : todayTasks.length === 0 ? (
          <Card>
            <Text variant="body" color="textSecondary">
              {t('home.noTasksToday')}
            </Text>
          </Card>
        ) : (
          <View style={styles.list}>
            {todayTasks.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
            {tasksDone === todayTasks.length ? (
              <Text variant="caption" color="success">
                {t('home.allTasksDone')}
              </Text>
            ) : null}
          </View>
        )}
      </Animated.View>

      {/* Quick actions */}
      <Animated.View entering={enter(4)} style={styles.section}>
        <SectionHeader title={t('home.quickActions')} />
        <View style={styles.quickGrid}>
          <QuickAction icon={ClipboardCheck} label={t('home.quickExam')} desc={t('home.quickExamDesc')} onPress={() => router.push('/exam/setup')} />
          <QuickAction icon={Layers} label={t('home.quickCards')} desc={t('home.quickCardsDesc')} onPress={() => router.push('/flashcards')} />
          <QuickAction icon={Timer} label={t('home.quickFocus')} desc={t('home.quickFocusDesc')} onPress={() => router.push('/focus')} />
          <QuickAction icon={TriangleAlert} label={t('home.quickMistakes')} desc={t('home.quickMistakesDesc')} onPress={() => router.push('/exam/setup?mode=practice')} />
          <QuickAction icon={Sparkles} label={t('home.quickAsk')} desc={t('home.quickAskDesc')} onPress={() => router.navigate('/tutor')} />
          <QuickAction
            icon={NotebookPen}
            label={t('home.quickNote')}
            desc={t('home.quickNoteDesc')}
            onPress={() => (courses[0] ? router.push(`/course/${courses[0].id}/note`) : router.push('/course/new'))}
          />
        </View>
      </Animated.View>

      {/* Courses in progress */}
      {inProgress.length > 0 ? (
        <Animated.View entering={enter(5)} style={styles.section}>
          <SectionHeader title={t('home.continueCourses')} actionLabel={t('common.seeAll')} onAction={() => router.navigate('/courses')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {inProgress.map((c) => (
              <CourseCard key={c.id} course={c} compact />
            ))}
          </ScrollView>
        </Animated.View>
      ) : null}

      {/* AI tutor */}
      <Animated.View entering={enter(6)}>
        <Card tone="primary" style={styles.tutorCard}>
          <View style={[styles.tutorIcon, { backgroundColor: colors.primary }]}>
            <Sparkles size={20} color={colors.onPrimary} />
          </View>
          <View style={styles.flex}>
            <Text variant="heading">{t('home.tutorTitle')}</Text>
            <Text variant="caption" color="textSecondary">
              {t('home.tutorBody')}
            </Text>
            <Button label={t('home.tutorCta')} size="sm" onPress={() => router.navigate('/tutor')} style={styles.tutorBtn} />
          </View>
        </Card>
      </Animated.View>

      {/* Recent scores */}
      <Animated.View entering={enter(7)} style={styles.section}>
        <SectionHeader title={t('home.recentScores')} />
        <Card style={styles.scoreCard}>
          <View style={[styles.tileIcon, { backgroundColor: colors.successMuted }]}>
            <Trophy size={20} color={colors.success} />
          </View>
          {avg === null ? (
            <Text variant="caption" color="textSecondary" style={styles.flex}>
              {t('home.noAttempts')}
            </Text>
          ) : (
            <View style={styles.flex}>
              <Text variant="caption" color="textSecondary">
                {t('home.recentAverage', { count: Math.min(3, attempts.length) })}
              </Text>
              <Text variant="title" tabular>
                %{avg}
              </Text>
            </View>
          )}
          {avg !== null ? (
            <Button label={t('common.seeAll')} variant="ghost" size="sm" onPress={() => router.navigate('/stats')} />
          ) : null}
        </Card>
      </Animated.View>
    </Screen>
  );
}

function QuickAction({
  icon: Icon,
  label,
  desc,
  onPress,
}: {
  icon: LucideIcon;
  label: string;
  desc: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.quick, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={[styles.quickIcon, { backgroundColor: colors.primaryMuted }]}>
        <Icon size={18} color={colors.primary} strokeWidth={2} />
      </View>
      <Text variant="bodyStrong" numberOfLines={1}>
        {label}
      </Text>
      <Text variant="micro" color="textSecondary" numberOfLines={2}>
        {desc}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.md },
  routeEmpty: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  routeCard: { gap: space.md, padding: space.xl },
  countdownRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  bigNumber: { fontSize: 48, lineHeight: 54 },
  noExam: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  tiles: { flexDirection: 'row', gap: space.md },
  tile: { flex: 1, gap: space.xs, padding: space.md },
  tileIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  streakHint: { marginTop: -space.md },
  section: { gap: space.md },
  list: { gap: space.sm },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  quick: {
    flexBasis: '48%',
    flexGrow: 1,
    alignItems: 'flex-start',
    gap: space.xs,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  quickIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  hScroll: { gap: space.md, paddingRight: space.lg },
  tutorCard: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  tutorIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  tutorBtn: { marginTop: space.md },
  scoreCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  rescueCard: { gap: space.md },
  rescueHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
