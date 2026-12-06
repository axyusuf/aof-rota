import { router, useLocalSearchParams } from 'expo-router';
import { ClipboardCheck, Play, RotateCcw, Timer } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, Chip, EmptyState, Screen, ScreenHeader, Skeleton, Text } from '@/components/ui';
import { defaultTimeLimitSec, shuffle } from '@/lib/examScoring';
import { useQuestions } from '@/services/content';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';
import type { ExamMode } from '@/types/models';

const COUNTS = [5, 10, 20] as const;
const TIMES = [0, 10, 20, 30, 45] as const; // 0 = automatic (1.5 min per question)

export default function ExamSetupScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ courseId?: string; unitId?: string }>();
  const courses = useAppStore((s) => s.courses);
  const activeExam = useAppStore((s) => s.activeExam);
  const startExam = useAppStore((s) => s.startExam);
  const discardExam = useAppStore((s) => s.discardExam);
  const [courseId, setCourseId] = useState<string | null>(params.courseId ?? null);
  const [unitId, setUnitId] = useState<string | null>(params.unitId ?? null);
  const [count, setCount] = useState<number>(10);
  const [minutes, setMinutes] = useState<number>(0);
  const { data: pool, isLoading, isError, refetch } = useQuestions({ courseId, unitId });

  const course = courses.find((c) => c.id === courseId) ?? null;
  const unit = course?.units.find((u) => u.id === unitId) ?? null;
  const available = pool?.length ?? 0;
  const take = Math.min(count, available);
  const timeLimitSec = minutes ? minutes * 60 : defaultTimeLimitSec(take);

  const start = () => {
    if (!pool?.length) return;
    const mode: ExamMode = unit ? 'unit' : course ? 'course' : 'mixed';
    const title = unit ? unit.title : course ? course.name : t('exam.allCourses');
    startExam({ title, mode, courseId, unitId, questions: shuffle(pool).slice(0, take), timeLimitSec });
    router.replace('/exam/run');
  };

  return (
    <Screen
      header={<ScreenHeader />}
      footer={
        <Button
          label={t('exam.start')}
          icon={Play}
          onPress={start}
          disabled={!take}
          fullWidth
          testID="exam-start"
        />
      }
    >
      <View style={styles.intro}>
        <Text variant="title">{t('exam.setupTitle')}</Text>
        <Text variant="body" color="textSecondary">
          {t('exam.setupBody')}
        </Text>
      </View>

      {activeExam ? (
        <Card tone="primary" style={styles.resume}>
          <Text variant="bodyStrong">{activeExam.title}</Text>
          <Text variant="caption" color="textSecondary">
            {t('exam.question', { current: activeExam.current + 1, total: activeExam.questions.length })}
          </Text>
          <View style={styles.row}>
            <Button label={t('common.continue')} size="sm" onPress={() => router.replace('/exam/run')} />
            <Button label={t('exam.quit')} size="sm" variant="ghost" icon={RotateCcw} onPress={discardExam} />
          </View>
        </Card>
      ) : null}

      <View style={styles.section}>
        <Text variant="caption" color="textSecondary">
          {t('exam.scope')}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip
            label={t('exam.allCourses')}
            selected={courseId === null}
            onPress={() => {
              setCourseId(null);
              setUnitId(null);
            }}
          />
          {courses.map((c) => (
            <Chip
              key={c.id}
              label={c.code}
              selected={courseId === c.id}
              onPress={() => {
                setCourseId(c.id);
                setUnitId(null);
              }}
            />
          ))}
        </ScrollView>
        {course ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Chip label={t('exam.allUnits')} selected={unitId === null} onPress={() => setUnitId(null)} />
            {course.units.map((u) => (
              <Chip key={u.id} label={`${u.order}. ${u.title}`} selected={unitId === u.id} onPress={() => setUnitId(u.id)} />
            ))}
          </ScrollView>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="caption" color="textSecondary">
          {t('exam.questionCount')}
        </Text>
        <View style={styles.chipsWrap}>
          {COUNTS.map((n) => (
            <Chip key={n} label={String(n)} selected={count === n} onPress={() => setCount(n)} />
          ))}
        </View>
        {isLoading ? (
          <Skeleton width={140} height={14} />
        ) : (
          <Text variant="caption" color={available ? 'textTertiary' : 'warning'}>
            {t('exam.available', { count: available })}
          </Text>
        )}
      </View>

      <View style={styles.section}>
        <Text variant="caption" color="textSecondary">
          {t('exam.timeLimit')}
        </Text>
        <View style={styles.chipsWrap}>
          {TIMES.map((m) => (
            <Chip
              key={m}
              icon={m === 0 ? Timer : undefined}
              label={m === 0 ? t('common.minutes', { count: Math.round(defaultTimeLimitSec(take) / 60) }) : t('common.minutes', { count: m })}
              selected={minutes === m}
              onPress={() => setMinutes(m)}
            />
          ))}
        </View>
      </View>

      {isError ? (
        <EmptyState icon={ClipboardCheck} title={t('errors.generic')} actionLabel={t('common.retry')} onAction={() => void refetch()} compact />
      ) : !isLoading && !available ? (
        <EmptyState icon={ClipboardCheck} title={t('course.noQuestions')} body={t('exam.noQuestions')} compact />
      ) : (
        <Card style={styles.summary}>
          <ClipboardCheck size={20} color={colors.primary} />
          <Text variant="body" style={styles.flex}>
            {t('exam.summaryLine', { scope: unit?.title ?? course?.name ?? t('exam.allCourses'), count: take, minutes: Math.round(timeLimitSec / 60) })}
          </Text>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  intro: { gap: space.xs },
  resume: { gap: space.xs },
  row: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  section: { gap: space.sm },
  chips: { gap: space.sm, paddingRight: space.lg },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  summary: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
