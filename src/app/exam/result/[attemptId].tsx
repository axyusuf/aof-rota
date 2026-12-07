import { router, useLocalSearchParams } from 'expo-router';
import { Bookmark, CircleCheck, CircleMinus, CircleX, ClipboardCheck, Layers, RotateCcw, Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { Badge, Button, Card, DemoBadge, EmptyState, IconButton, ProgressBar, ProgressRing, Screen, ScreenHeader, StreakPill, Text } from '@/components/ui';
import { formatClock } from '@/lib/date';
import { computeAofNet, shuffle } from '@/lib/examScoring';
import { askTutor } from '@/services/ai/tutorSession';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space, type ColorName } from '@/theme/tokens';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function ExamResultScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const attempt = useAppStore((s) => s.attempts.find((a) => a.id === attemptId));
  const courses = useAppStore((s) => s.courses);
  const savedQuestions = useAppStore((s) => s.savedQuestions);
  const startExam = useAppStore((s) => s.startExam);
  const setTutorContext = useAppStore((s) => s.setTutorContext);
  const addFlashcard = useAppStore((s) => s.addFlashcard);
  const toggleSavedQuestion = useAppStore((s) => s.toggleSavedQuestion);
  const [convertedIds, setConvertedIds] = useState<Record<string, boolean>>({});

  if (!attempt) {
    return (
      <Screen header={<ScreenHeader />}>
        <EmptyState icon={ClipboardCheck} title={t('exam.notFound')} actionLabel={t('errors.goHome')} onAction={() => router.replace('/')} />
      </Screen>
    );
  }

  const tone: ColorName = attempt.scorePct >= 70 ? 'success' : attempt.scorePct >= 50 ? 'warning' : 'danger';
  const message = attempt.scorePct >= 70 ? t('exam.resultMessage.great') : attempt.scorePct >= 50 ? t('exam.resultMessage.good') : t('exam.resultMessage.low');

  const unitLabelFor = (courseId: string, unitId: string) => {
    const c = courses.find((x) => x.id === courseId);
    const u = c?.units.find((x) => x.id === unitId);
    return u ? `${u.order}. ${u.title}` : c?.name ?? attempt.title;
  };

  const topicStatsMap = new Map<string, { label: string; correct: number; total: number }>();
  const conceptsToReview: { index: number; unitLabel: string; concept: string }[] = [];

  attempt.questions.forEach((q, i) => {
    const key = q.unitId || q.courseId || 'general';
    const label = unitLabelFor(q.courseId, q.unitId);
    const entry = topicStatsMap.get(key) ?? { label, correct: 0, total: 0 };
    entry.total += 1;
    const mine = attempt.answers[i];
    if (mine === q.correctAnswer) {
      entry.correct += 1;
    } else {
      conceptsToReview.push({
        index: i,
        unitLabel: label,
        concept: q.question,
      });
    }
    topicStatsMap.set(key, entry);
  });

  const topicStats = Array.from(topicStatsMap.values()).map((item) => ({
    ...item,
    pct: item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0,
  }));

  const done = () => router.replace('/');
  const retake = () => {
    startExam({
      title: attempt.title,
      mode: attempt.mode,
      courseId: attempt.courseId,
      unitId: attempt.unitId,
      questions: shuffle(attempt.questions),
      timeLimitSec: attempt.timeLimitSec,
    });
    router.replace('/exam/run');
  };
  const explain = (index: number) => {
    const q = attempt.questions[index];
    const mine = attempt.answers[index];
    setTutorContext({ courseId: q.courseId, unitId: q.unitId });
    const prompt = t('tutor.explainWrongPrompt', {
      question: q.question,
      mine: mine === null ? t('exam.noAnswer') : q.options[mine],
      correct: q.options[q.correctAnswer],
    });
    void askTutor(prompt);
    router.navigate('/tutor');
  };

  return (
    <Screen
      header={<ScreenHeader title={t('exam.resultTitle')} subtitle={attempt.title} onBack={done} right={<StreakPill />} />}
      footer={
        <View style={styles.footer}>
          <Button label={t('exam.retake')} icon={RotateCcw} variant="secondary" onPress={retake} style={styles.flex} fullWidth />
          <Button label={t('exam.done')} onPress={done} style={styles.flex} fullWidth testID="result-done" />
        </View>
      }
    >
      <Animated.View entering={ZoomIn.duration(450)} style={styles.hero}>
        <ProgressRing value={attempt.scorePct} size={140} stroke={12} color={colors[tone]}>
          <Text variant="micro" color="textSecondary" upper>
            {t('exam.score')}
          </Text>
          <Text variant="monoLarge" tabular testID="result-score">
            %{attempt.scorePct}
          </Text>
        </ProgressRing>
        <Text variant="heading" align="center">
          {message}
        </Text>
        {attempt.applyPenalty !== false ? (
          <View style={styles.netRow}>
            <Badge
              label={`${t('exam.netLabel')}: ${attempt.netScore ?? computeAofNet(attempt.correct, attempt.wrong, attempt.questions.length, true).netScore}`}
              tone={tone}
            />
            <Text variant="caption" color="textTertiary">
              {t('exam.netRuleHint')}
            </Text>
          </View>
        ) : null}
        {attempt.timedOut ? (
          <Text variant="caption" color="warning" align="center">
            {t('exam.timedOutNote')}
          </Text>
        ) : null}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(150).duration(400)} style={styles.tiles}>
        <Stat label={t('exam.correct')} value={attempt.correct} color="success" />
        <Stat label={t('exam.wrong')} value={attempt.wrong} color="danger" />
        <Stat label={t('exam.empty')} value={attempt.empty} color="textSecondary" />
        <Stat label={t('exam.duration')} value={formatClock(attempt.durationSec)} color="text" />
      </Animated.View>

      {topicStats.length > 0 ? (
        <Card style={styles.analysisCard}>
          <Text variant="heading">Konu Bazlı Başarı Analizi</Text>
          <View style={styles.topicList}>
            {topicStats.map((topic, idx) => {
              const barColor: ColorName = topic.pct >= 70 ? 'success' : topic.pct >= 50 ? 'warning' : 'danger';
              return (
                <View key={idx} style={styles.topicRow}>
                  <View style={styles.topicHead}>
                    <Text variant="caption" style={styles.flex} numberOfLines={1}>
                      {topic.label}
                    </Text>
                    <Text variant="caption" color={barColor} tabular>
                      %{topic.pct} ({topic.correct}/{topic.total})
                    </Text>
                  </View>
                  <ProgressBar value={topic.pct} color={colors[barColor]} height={6} />
                </View>
              );
            })}
          </View>
        </Card>
      ) : null}

      {conceptsToReview.length > 0 ? (
        <Card style={styles.analysisCard}>
          <Text variant="heading">Tekrar Edilmesi Gereken Kavramlar</Text>
          <View style={styles.topicList}>
            {conceptsToReview.slice(0, 5).map((item) => (
              <View key={item.index} style={[styles.conceptRow, { backgroundColor: colors.backgroundElevated }]}>
                <View style={styles.flex}>
                  <Text variant="micro" color="warning" numberOfLines={1}>
                    {item.unitLabel}
                  </Text>
                  <Text variant="caption" numberOfLines={2}>
                    {item.concept}
                  </Text>
                </View>
                <Button label="AI" icon={Sparkles} size="sm" variant="ghost" onPress={() => explain(item.index)} />
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      <View style={styles.review}>
        <Text variant="heading">{t('exam.review')}</Text>
        {attempt.questions.map((q, i) => {
          const mine = attempt.answers[i];
          const state = mine === null ? 'empty' : mine === q.correctAnswer ? 'correct' : 'wrong';
          const Icon = state === 'correct' ? CircleCheck : state === 'wrong' ? CircleX : CircleMinus;
          const iconColor = state === 'correct' ? colors.success : state === 'wrong' ? colors.danger : colors.textTertiary;
          return (
            <Card key={`${q.id}-${i}`} style={styles.qCard}>
              <View style={styles.qHead}>
                <Icon size={20} color={iconColor} />
                <Text variant="micro" color="textSecondary" upper style={styles.flex}>
                  {t('exam.question', { current: i + 1, total: attempt.questions.length })}
                </Text>
                {q.isAi ? <Badge label={t('exam.originalBadge')} tone="primary" /> : null}
                {q.isDemo ? <DemoBadge /> : null}
                <IconButton
                  icon={Bookmark}
                  label={savedQuestions[q.id] ? t('exam.savedQuestion') : t('exam.saveQuestion')}
                  variant={savedQuestions[q.id] ? 'tinted' : 'plain'}
                  size={34}
                  onPress={() => toggleSavedQuestion(q)}
                />
              </View>
              <Text variant="bodyStrong">{q.question}</Text>
              {state !== 'correct' ? (
                <AnswerLine
                  label={t('exam.yourAnswer')}
                  value={mine === null ? t('exam.noAnswer') : `${LETTERS[mine]}) ${q.options[mine]}`}
                  color={mine === null ? 'textTertiary' : 'danger'}
                />
              ) : null}
              <AnswerLine label={t('exam.correctAnswer')} value={`${LETTERS[q.correctAnswer]}) ${q.options[q.correctAnswer]}`} color="success" />
              <View style={[styles.explanation, { backgroundColor: colors.backgroundElevated }]}>
                <Text variant="micro" color="textSecondary" upper>
                  {t('exam.explanation')}
                </Text>
                <Text variant="caption">{q.explanation}</Text>
              </View>
              <View style={styles.qActions}>
                <Button
                  label={convertedIds[q.id] ? t('exam.flashcardAdded') : t('exam.toFlashcard')}
                  icon={Layers}
                  variant="ghost"
                  size="sm"
                  disabled={Boolean(convertedIds[q.id])}
                  onPress={() => {
                    addFlashcard({
                      courseId: q.courseId,
                      unitId: q.unitId,
                      front: q.question,
                      back: `${LETTERS[q.correctAnswer]}) ${q.options[q.correctAnswer]}\n\n${q.explanation}`,
                    });
                    setConvertedIds((prev) => ({ ...prev, [q.id]: true }));
                  }}
                />
                {state !== 'correct' ? (
                  <Button label={t('exam.explainWithAi')} icon={Sparkles} variant="ghost" size="sm" onPress={() => explain(i)} />
                ) : null}
              </View>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

function Stat({ label, value, color }: { label: string; value: number | string; color: ColorName }) {
  return (
    <Card style={styles.stat} padded={false}>
      <Text variant="title" color={color} tabular>
        {value}
      </Text>
      <Text variant="micro" color="textSecondary" upper>
        {label}
      </Text>
    </Card>
  );
}

function AnswerLine({ label, value, color }: { label: string; value: string; color: ColorName }) {
  return (
    <View style={styles.answerLine}>
      <Text variant="micro" color="textTertiary" upper>
        {label}
      </Text>
      <Text variant="caption" color={color}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footer: { flexDirection: 'row', gap: space.md },
  hero: { alignItems: 'center', gap: space.md, paddingTop: space.md },
  tiles: { flexDirection: 'row', gap: space.sm },
  stat: { flex: 1, alignItems: 'center', paddingVertical: space.md, gap: 2 },
  review: { gap: space.md },
  qCard: { gap: space.sm },
  qHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  answerLine: { gap: 2 },
  explanation: { padding: space.md, borderRadius: radius.sm, gap: 4 },
  netRow: { alignItems: 'center', gap: space.xs },
  qActions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  analysisCard: { gap: space.md },
  topicList: { gap: space.sm },
  topicRow: { gap: 6 },
  topicHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  conceptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.sm,
  },
});
