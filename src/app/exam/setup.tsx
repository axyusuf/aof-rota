import { router, useLocalSearchParams } from 'expo-router';
import { Bookmark, CheckCircle2, ClipboardCheck, Layers, Play, RotateCcw, Sparkles, Timer, TriangleAlert } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Chip, EmptyState, PressableScale, Screen, ScreenHeader, SegmentedControl, Skeleton, StreakPill, Text } from '@/components/ui';
import { SAK201U_FLASHCARDS } from '@/data/bank/sak201u';
import { buildUniversalFlashcards } from '@/data/bank/universal';
import { defaultTimeLimitSec, shuffle } from '@/lib/examScoring';
import { useQuestions } from '@/services/content';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { ExamMode, ExamScopeFilter, QuestionCategory } from '@/types/models';

type SetupFeatureMode = 'classic' | 'case' | 'cards';
type CategoryFilter = 'all' | Extract<QuestionCategory, 'past_like' | 'challenging'>;

const COUNTS = [5, 10, 20] as const;
const TIMES = [0, 10, 20, 30, 45] as const; // 0 = untimed (Süresiz)

export default function ExamSetupScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ courseId?: string; unitId?: string; mode?: string }>();
  const courses = useAppStore((s) => s.courses);
  const activeExam = useAppStore((s) => s.activeExam);
  const wrongQuestions = useAppStore((s) => s.wrongQuestions);
  const savedQuestions = useAppStore((s) => s.savedQuestions);
  const flashcards = useAppStore((s) => s.flashcards);
  const addFlashcards = useAppStore((s) => s.addFlashcards);
  const startExam = useAppStore((s) => s.startExam);
  const discardExam = useAppStore((s) => s.discardExam);
  const [featureMode, setFeatureMode] = useState<SetupFeatureMode>('classic');
  const [studyType, setStudyType] = useState<'exam' | 'practice'>(params.mode === 'practice' ? 'practice' : 'exam');
  const [scopeFilter, setScopeFilter] = useState<ExamScopeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [courseId, setCourseId] = useState<string | null>(params.courseId ?? null);
  const [unitId, setUnitId] = useState<string | null>(params.unitId ?? null);
  const [count, setCount] = useState<number>(10);
  const [minutes, setMinutes] = useState<number>(0);
  const { data: pool, isLoading, isError, refetch } = useQuestions({
    courseId,
    unitId,
    scope: scopeFilter,
    category: categoryFilter,
  });

  const course = courses.find((c) => c.id === courseId) ?? null;
  const unit = course?.units.find((u) => u.id === unitId) ?? null;
  const available = pool?.length ?? 0;
  const take = Math.min(count, available);
  const isPractice = studyType === 'practice';
  const timeLimitSec = isPractice ? 0 : minutes * 60;
  const wrongList = Object.values(wrongQuestions).map((w) => w.question);
  const savedList = Object.values(savedQuestions);

  const start = () => {
    if (!pool?.length) return;
    const mode: ExamMode = isPractice ? 'practice' : unit ? 'unit' : course ? 'course' : 'mixed';
    const title = unit ? unit.title : course ? course.name : t('exam.allCourses');
    startExam({ title, mode, courseId, unitId, questions: shuffle(pool).slice(0, take), timeLimitSec });
    router.replace('/exam/run');
  };

  const startMistakesExam = () => {
    if (!wrongList.length) return;
    const qs = shuffle(wrongList).slice(0, Math.min(count, wrongList.length));
    startExam({
      title: t('exam.mistakesTitle', { count: qs.length }),
      mode: 'mistakes',
      courseId: null,
      unitId: null,
      questions: qs,
      timeLimitSec: isPractice ? 0 : defaultTimeLimitSec(qs.length),
    });
    router.replace('/exam/run');
  };

  const startSavedExam = () => {
    if (!savedList.length) return;
    const qs = shuffle(savedList).slice(0, Math.min(count, savedList.length));
    startExam({
      title: t('exam.savedTitle', { count: qs.length }),
      mode: isPractice ? 'practice' : 'saved',
      courseId: null,
      unitId: null,
      questions: qs,
      timeLimitSec: isPractice ? 0 : defaultTimeLimitSec(qs.length),
    });
    router.replace('/exam/run');
  };

  const targetCourse = course ?? courses[0] ?? null;

  const startCardsMode = () => {
    if (!targetCourse) return;
    const existing = flashcards.filter(
      (f) => f.courseId === targetCourse.id && (!unit || f.unitId === unit.id),
    );
    if (existing.length > 0) {
      router.push(`/flashcards/review?all=1&courseId=${targetCourse.id}${unit ? `&unitId=${unit.id}` : ''}`);
      return;
    }
    const bundled = SAK201U_FLASHCARDS.filter(
      (f) => f.courseId === targetCourse.id && (!unit || f.unitId === unit.id),
    );
    const items = bundled.length > 0 ? bundled : buildUniversalFlashcards(targetCourse, unit);
    if (items.length > 0) {
      addFlashcards(
        items.map((item) => ({
          courseId: item.courseId,
          unitId: item.unitId,
          front: item.front,
          back: item.back,
          isAi: false,
        })),
      );
      router.push(`/flashcards/review?all=1&courseId=${targetCourse.id}${unit ? `&unitId=${unit.id}` : ''}`);
    } else {
      router.push('/flashcards');
    }
  };

  return (
    <Screen header={<ScreenHeader right={<StreakPill />} />}>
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
          {t('exam.modeLabel')}
        </Text>
        <SegmentedControl
          options={[
            { value: 'exam', label: t('exam.modeExam') },
            { value: 'practice', label: t('exam.modePractice') },
          ]}
          value={studyType}
          onChange={setStudyType}
        />
      </View>

      {wrongList.length > 0 || savedList.length > 0 ? (
        <View style={styles.section}>
          {wrongList.length > 0 ? (
            <Card style={styles.resume}>
              <View style={styles.row}>
                <TriangleAlert size={18} color={colors.warning} />
                <Text variant="bodyStrong" style={styles.flex}>
                  {t('exam.mistakesTitle', { count: wrongList.length })}
                </Text>
                <Button label={t('exam.mistakesStart')} size="sm" variant="secondary" onPress={startMistakesExam} />
              </View>
              <Text variant="caption" color="textSecondary">
                {t('exam.mistakesBody')}
              </Text>
            </Card>
          ) : null}
          {savedList.length > 0 ? (
            <Card style={styles.resume}>
              <View style={styles.row}>
                <Bookmark size={18} color={colors.primary} />
                <Text variant="bodyStrong" style={styles.flex}>
                  {t('exam.savedTitle', { count: savedList.length })}
                </Text>
                <Button label={t('exam.savedStart')} size="sm" variant="secondary" onPress={startSavedExam} />
              </View>
            </Card>
          ) : null}
        </View>
      ) : null}

      <View style={styles.section}>
        <Text variant="caption" color="textSecondary">
          {t('exam.examScopeLabel')}
        </Text>
        <View style={styles.chipsWrap}>
          {(
            [
              ['all', t('exam.scopeAll')],
              ['midterm', t('exam.scopeMidterm')],
              ['final', t('exam.scopeFinal')],
            ] as const
          ).map(([val, label]) => (
            <Chip key={val} label={label} selected={scopeFilter === val} onPress={() => setScopeFilter(val)} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text variant="caption" color="textSecondary">
          {t('exam.scope')}
        </Text>
        <View style={styles.verticalList}>
          <PressableScale
            onPress={() => {
              setCourseId(null);
              setUnitId(null);
            }}
            style={[
              styles.selectRow,
              {
                backgroundColor: courseId === null ? colors.primaryMuted : colors.card,
                borderColor: courseId === null ? colors.primary : colors.border,
              },
            ]}
          >
            <View style={styles.flex}>
              <Text variant="bodyStrong">{t('exam.allCourses')}</Text>
              <Text variant="micro" color="textSecondary">
                {courses.length} ders · karma soru havuzu
              </Text>
            </View>
            {courseId === null ? <CheckCircle2 size={18} color={colors.primary} /> : null}
          </PressableScale>
          {courses.map((c) => {
            const active = courseId === c.id;
            return (
              <PressableScale
                key={c.id}
                onPress={() => {
                  setCourseId(c.id);
                  setUnitId(null);
                }}
                style={[
                  styles.selectRow,
                  {
                    backgroundColor: active ? colors.primaryMuted : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                    borderWidth: active ? 1.5 : 1,
                  },
                ]}
              >
                <View style={styles.flex}>
                  <Text variant="bodyStrong" numberOfLines={2}>
                    {c.name}
                  </Text>
                  <Text variant="micro" color="textSecondary">
                    {c.code} · {c.units.length} ünite
                  </Text>
                </View>
                {active ? <CheckCircle2 size={18} color={colors.primary} /> : null}
              </PressableScale>
            );
          })}
        </View>
        {course ? (
          <View style={styles.unitList}>
            <Text variant="caption" color="textSecondary" style={styles.unitHeading}>
              Üniteler ({course.units.length})
            </Text>
            <PressableScale
              onPress={() => setUnitId(null)}
              style={[
                styles.unitRow,
                {
                  backgroundColor: unitId === null ? colors.primaryMuted : colors.card,
                  borderColor: unitId === null ? colors.primary : colors.border,
                  borderWidth: unitId === null ? 1.5 : 1,
                },
              ]}
            >
              <Text variant="bodyStrong" style={styles.flex}>
                {t('exam.allUnits')}
              </Text>
              {unitId === null ? <CheckCircle2 size={16} color={colors.primary} /> : null}
            </PressableScale>
            {course.units.map((u) => {
              const active = unitId === u.id;
              return (
                <PressableScale
                  key={u.id}
                  onPress={() => setUnitId(u.id)}
                  style={[
                    styles.unitRow,
                    {
                      backgroundColor: active ? colors.primaryMuted : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                      borderWidth: active ? 1.5 : 1,
                    },
                  ]}
                >
                  <Text variant={active ? 'bodyStrong' : 'caption'} style={styles.flex} numberOfLines={1}>
                    {u.order}. {u.title}
                  </Text>
                  {active ? <CheckCircle2 size={16} color={colors.primary} /> : null}
                </PressableScale>
              );
            })}
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text variant="caption" color="textSecondary">
          Çalışma Modu
        </Text>
        <SegmentedControl<SetupFeatureMode>
          options={[
            { value: 'classic', label: 'Klasik Test' },
            { value: 'case', label: 'Vaka Analizi' },
            { value: 'cards', label: 'Hap Bilgi' },
          ]}
          value={featureMode}
          onChange={setFeatureMode}
        />
      </View>

      {featureMode === 'classic' ? (
        <>
          <View style={styles.section}>
            <Text variant="caption" color="textSecondary">
              Soru Tipi / Zorluk
            </Text>
            <View style={styles.chipsWrap}>
              {(
                [
                  ['all', 'Tümü'],
                  ['past_like', 'Çıkmış Benzeri'],
                  ['challenging', 'Zorlayıcı'],
                ] as const
              ).map(([val, label]) => (
                <Chip key={val} label={label} selected={categoryFilter === val} onPress={() => setCategoryFilter(val)} />
              ))}
            </View>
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
              <View style={[styles.infoBadge, { backgroundColor: colors.primaryMuted, borderColor: `${colors.primary}44` }]}>
                <ClipboardCheck size={14} color={colors.primary} />
                <Text variant="caption" color="primary" style={styles.flex}>
                  {unit
                    ? `Bu ünitede ${available} hazır sınav sorusu mevcut`
                    : `Bu seçimde ${available} hazır sınav sorusu mevcut`}
                </Text>
              </View>
            )}
          </View>

          {!isPractice ? (
            <View style={styles.section}>
              <Text variant="caption" color="textSecondary">
                {t('exam.timeLimit')}
              </Text>
              <View style={styles.chipsWrap}>
                {TIMES.map((m) => (
                  <Chip
                    key={m}
                    icon={m === 0 ? Timer : undefined}
                    label={m === 0 ? 'Süresiz' : t('common.minutes', { count: m })}
                    selected={minutes === m}
                    onPress={() => setMinutes(m)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          {isError ? (
            <EmptyState icon={ClipboardCheck} title={t('errors.generic')} actionLabel={t('common.retry')} onAction={() => void refetch()} compact />
          ) : !isLoading && !available ? (
            <EmptyState icon={ClipboardCheck} title={t('course.noQuestions')} body={t('exam.noQuestions')} compact />
          ) : (
            <>
              <Card style={styles.summary}>
                <ClipboardCheck size={20} color={colors.primary} />
                <Text variant="body" style={styles.flex}>
                  {isPractice || timeLimitSec === 0
                    ? `${unit?.title ?? course?.name ?? t('exam.allCourses')} · ${take} soru · ${isPractice ? t('exam.modePractice') : 'Süresiz'}`
                    : t('exam.summaryLine', { scope: unit?.title ?? course?.name ?? t('exam.allCourses'), count: take, minutes: Math.round(timeLimitSec / 60) })}
                </Text>
              </Card>
              <Button label="Testi Başlat" icon={Play} onPress={start} fullWidth testID="exam-start" />
            </>
          )}
        </>
      ) : featureMode === 'case' ? (
        <Card style={styles.resume}>
          <View style={styles.row}>
            <Sparkles size={18} color={colors.primary} />
            <Text variant="bodyStrong" style={styles.flex}>
              Vaka Analizi · {unit?.title ?? targetCourse?.name ?? t('exam.allCourses')}
            </Text>
          </View>
          <Text variant="caption" color="textSecondary">
            Hazır yönetim ve saha krizi senaryoları üzerinde kararını ver, anlık puan ve değerlendirme analizi al.
          </Text>
          <Button
            label="Vaka Analizini Başlat"
            icon={Play}
            disabled={!targetCourse}
            onPress={() =>
              targetCourse &&
              router.push(`/exam/case?courseId=${targetCourse.id}${unit ? `&unitId=${unit.id}` : ''}`)
            }
            fullWidth
          />
        </Card>
      ) : (
        <Card style={styles.resume}>
          <View style={styles.row}>
            <Layers size={18} color={colors.secondary} />
            <Text variant="bodyStrong" style={styles.flex}>
              Hap Bilgi · {unit?.title ?? targetCourse?.name ?? t('exam.allCourses')}
            </Text>
          </View>
          <Text variant="caption" color="textSecondary">
            Soru çözmeden önce sağa/sola kaydırılabilen, dokununca dönen ön/arka yüzlü kartlarla hızlı tekrar yap.
          </Text>
          <Button
            label="Hap Bilgi Kartlarını Aç"
            icon={Layers}
            disabled={!targetCourse}
            onPress={startCardsMode}
            fullWidth
          />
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
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  verticalList: { gap: space.xs },
  unitList: { gap: 6, marginTop: space.xs },
  unitHeading: { marginTop: space.xs },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 3,
    borderRadius: 10,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs + 2,
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: 12,
    borderWidth: 1,
  },
  summary: { flexDirection: 'row', alignItems: 'center', gap: space.md },
});
