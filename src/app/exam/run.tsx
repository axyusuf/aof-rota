import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ChevronLeft, ChevronRight, ClipboardCheck, Clock, Flag, X } from 'lucide-react-native';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  Badge,
  Button,
  ConfirmDialog,
  DemoBadge,
  EmptyState,
  IconButton,
  PressableScale,
  ProgressBar,
  Screen,
  Text,
} from '@/components/ui';
import { formatClock } from '@/lib/date';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function ExamRunScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const exam = useAppStore((s) => s.activeExam);
  const answerQuestion = useAppStore((s) => s.answerQuestion);
  const goToQuestion = useAppStore((s) => s.goToQuestion);
  const finishExam = useAppStore((s) => s.finishExam);
  const discardExam = useAppStore((s) => s.discardExam);
  const [now, setNow] = useState(() => Date.now());
  const [dialog, setDialog] = useState<'finish' | 'quit' | null>(null);
  const finishing = useRef(false);

  const deadline = exam ? new Date(exam.startedAt).getTime() + exam.timeLimitSec * 1000 : 0;
  const remaining = Math.max(0, Math.round((deadline - now) / 1000));

  const finish = (timedOut: boolean) => {
    if (finishing.current) return;
    finishing.current = true;
    const id = finishExam(timedOut);
    if (id) router.replace(`/exam/result/${id}`);
  };

  const onTick = useEffectEvent((current: number) => {
    setNow(current);
    if (current >= deadline) finish(true);
  });

  const examId = exam?.id;
  useEffect(() => {
    if (!examId) return;
    const timer = setInterval(() => onTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [examId]);

  if (!exam) {
    return (
      <Screen>
        <EmptyState icon={ClipboardCheck} title={t('exam.noActive')} actionLabel={t('exam.setupTitle')} onAction={() => router.replace('/exam/setup')} />
      </Screen>
    );
  }

  const q = exam.questions[exam.current];
  const selected = exam.answers[exam.current];
  const answered = exam.answers.filter((a) => a !== null).length;
  const empty = exam.questions.length - answered;
  const isLast = exam.current === exam.questions.length - 1;
  const lowTime = remaining <= 60;

  return (
    <Screen
      header={
        <View style={styles.header}>
          <IconButton icon={X} label={t('exam.quit')} onPress={() => setDialog('quit')} />
          <View style={styles.headerCenter}>
            <Text variant="subheading" numberOfLines={1}>
              {exam.title}
            </Text>
            <Text variant="micro" color="textSecondary">
              {t('exam.question', { current: exam.current + 1, total: exam.questions.length })}
            </Text>
          </View>
          <View
            style={[styles.timer, { backgroundColor: lowTime ? colors.dangerMuted : colors.card, borderColor: lowTime ? colors.danger : colors.border }]}
            accessibilityLabel={`${t('exam.timeLimit')}: ${formatClock(remaining)}`}
            accessibilityRole="timer"
          >
            <Clock size={14} color={lowTime ? colors.danger : colors.textSecondary} />
            <Text variant="mono" color={lowTime ? 'danger' : 'text'} tabular>
              {formatClock(remaining)}
            </Text>
          </View>
        </View>
      }
      footer={
        <View style={styles.footer}>
          <Button
            label={t('common.previous')}
            icon={ChevronLeft}
            variant="secondary"
            disabled={exam.current === 0}
            onPress={() => goToQuestion(exam.current - 1)}
            style={styles.flex}
            fullWidth
          />
          {isLast ? (
            <Button label={t('exam.finish')} icon={Flag} onPress={() => setDialog('finish')} style={styles.flex} fullWidth testID="exam-finish" />
          ) : (
            <Button
              label={t('common.next')}
              iconRight={ChevronRight}
              onPress={() => goToQuestion(exam.current + 1)}
              style={styles.flex}
              fullWidth
              testID="exam-next"
            />
          )}
        </View>
      }
    >
      <ProgressBar value={(answered / exam.questions.length) * 100} color={colors.secondary} height={4} />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.nav} accessibilityLabel={t('exam.navigator')}>
        {exam.questions.map((_, i) => {
          const isCurrent = i === exam.current;
          const isAnswered = exam.answers[i] !== null;
          return (
            <PressableScale
              key={i}
              onPress={() => goToQuestion(i)}
              accessibilityRole="button"
              accessibilityLabel={t('exam.question', { current: i + 1, total: exam.questions.length })}
              accessibilityState={{ selected: isCurrent }}
              style={[
                styles.navItem,
                {
                  backgroundColor: isAnswered ? colors.primaryMuted : colors.card,
                  borderColor: isCurrent ? colors.primary : colors.border,
                },
              ]}
            >
              <Text variant="caption" color={isAnswered ? 'primary' : 'textSecondary'} tabular>
                {i + 1}
              </Text>
            </PressableScale>
          );
        })}
      </ScrollView>

      <Animated.View key={q.id} entering={FadeIn.duration(220)} style={styles.questionWrap}>
        <View style={styles.badges}>
          <Badge label={t(`exam.difficulty.${q.difficulty}`)} tone={q.difficulty === 'hard' ? 'danger' : q.difficulty === 'medium' ? 'warning' : 'success'} />
          {q.isDemo ? <DemoBadge /> : null}
        </View>
        <Text variant="heading" style={styles.question} accessibilityRole="header">
          {q.question}
        </Text>

        <View style={styles.options} accessibilityRole="radiogroup">
          {q.options.map((opt, i) => {
            const isSelected = selected === i;
            return (
              <PressableScale
                key={i}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                aria-checked={isSelected}
                accessibilityLabel={`${LETTERS[i]}) ${opt}`}
                onPress={() => {
                  if (Platform.OS !== 'web') void Haptics.selectionAsync();
                  answerQuestion(exam.current, i);
                }}
                pressedScale={0.985}
                style={[
                  styles.option,
                  {
                    backgroundColor: isSelected ? colors.primaryMuted : colors.card,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                testID={`option-${i}`}
              >
                <View style={[styles.letter, { backgroundColor: isSelected ? colors.primary : colors.backgroundElevated, borderColor: isSelected ? colors.primary : colors.borderStrong }]}>
                  <Text variant="caption" style={{ color: isSelected ? colors.onPrimary : colors.textSecondary }}>
                    {LETTERS[i]}
                  </Text>
                </View>
                <Text variant="body" style={styles.flex}>
                  {opt}
                </Text>
              </PressableScale>
            );
          })}
        </View>
        {selected !== null ? (
          <Button label={t('exam.clear')} variant="ghost" size="sm" onPress={() => answerQuestion(exam.current, null)} />
        ) : null}
      </Animated.View>

      <ConfirmDialog
        visible={dialog === 'finish'}
        title={t('exam.finishTitle')}
        body={empty ? t('exam.finishBody', { empty }) : t('exam.finishBodyAll')}
        confirmLabel={t('exam.finish')}
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setDialog(null);
          finish(false);
        }}
      />
      <ConfirmDialog
        visible={dialog === 'quit'}
        title={t('exam.quitTitle')}
        body={t('exam.quitBody')}
        confirmLabel={t('exam.quit')}
        destructive
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setDialog(null);
          discardExam();
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.sm, paddingRight: space.lg, minHeight: 56, gap: space.sm },
  headerCenter: { flex: 1 },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  footer: { flexDirection: 'row', gap: space.md },
  nav: { gap: space.sm, paddingRight: space.lg },
  navItem: { width: 38, height: 38, borderRadius: radius.sm, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  questionWrap: { gap: space.lg },
  badges: { flexDirection: 'row', gap: space.sm },
  question: { fontSize: 19, lineHeight: 27 },
  options: { gap: space.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    minHeight: 56,
  },
  letter: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
