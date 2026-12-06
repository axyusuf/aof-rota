import { router, useLocalSearchParams } from 'expo-router';
import { CircleCheck, CircleMinus, CircleX, ClipboardCheck, RotateCcw, Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { Button, Card, DemoBadge, EmptyState, ProgressRing, Screen, ScreenHeader, Text } from '@/components/ui';
import { formatClock } from '@/lib/date';
import { shuffle } from '@/lib/examScoring';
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
  const startExam = useAppStore((s) => s.startExam);
  const setTutorContext = useAppStore((s) => s.setTutorContext);

  if (!attempt) {
    return (
      <Screen header={<ScreenHeader />}>
        <EmptyState icon={ClipboardCheck} title={t('exam.notFound')} actionLabel={t('errors.goHome')} onAction={() => router.replace('/')} />
      </Screen>
    );
  }

  const tone: ColorName = attempt.scorePct >= 70 ? 'success' : attempt.scorePct >= 50 ? 'warning' : 'danger';
  const message = attempt.scorePct >= 70 ? t('exam.resultMessage.great') : attempt.scorePct >= 50 ? t('exam.resultMessage.good') : t('exam.resultMessage.low');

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
      header={<ScreenHeader title={t('exam.resultTitle')} subtitle={attempt.title} onBack={done} />}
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
                {q.isDemo ? <DemoBadge /> : null}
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
              {state !== 'correct' ? (
                <Button label={t('exam.explainWithAi')} icon={Sparkles} variant="ghost" size="sm" onPress={() => explain(i)} />
              ) : null}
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
});
