import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Layers, RotateCcw, Trophy, X } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { FlipCard } from '@/components/cards/FlipCard';
import { Button, EmptyState, ProgressBar, Screen, ScreenHeader, Text } from '@/components/ui';
import { shuffle } from '@/lib/examScoring';
import { isDue } from '@/lib/leitner';
import { getApp, useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

export default function ReviewScreen() {
  const { t } = useTranslation();
  const { colors, accent } = useTheme();
  const params = useLocalSearchParams<{ courseId?: string; unitId?: string; all?: string }>();
  const cards = useAppStore((s) => s.flashcards);
  const courses = useAppStore((s) => s.courses);
  const reviewFlashcard = useAppStore((s) => s.reviewFlashcard);
  const finishFlashcardSession = useAppStore((s) => s.finishFlashcardSession);

  // The queue is fixed when the session opens; "Tekrar et" appends the card again at the end.
  const [queue, setQueue] = useState<string[]>(() => {
    const now = new Date();
    const pool = getApp().flashcards.filter(
      (f) =>
        (!params.courseId || f.courseId === params.courseId) &&
        (!params.unitId || f.unitId === params.unitId) &&
        (params.all === '1' || isDue(f, now)),
    );
    return shuffle(pool).map((f) => f.id);
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [tally, setTally] = useState({ knew: 0, again: 0 });
  const [startedAt] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/flashcards'));
  const end = (reviewed: number) => {
    if (!finished) {
      finishFlashcardSession({
        courseId: params.courseId ?? null,
        reviewed,
        seconds: (Date.now() - startedAt) / 1000,
      });
      setFinished(true);
    }
  };

  const card = cards.find((f) => f.id === queue[index]);
  const course = courses.find((c) => c.id === card?.courseId);
  const unit = course?.units.find((u) => u.id === card?.unitId);
  const done = index >= queue.length;

  const answer = (knew: boolean) => {
    if (!card) return;
    if (Platform.OS !== 'web') void Haptics.impactAsync(knew ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
    reviewFlashcard(card.id, knew);
    const nextTally = { knew: tally.knew + (knew ? 1 : 0), again: tally.again + (knew ? 0 : 1) };
    setTally(nextTally);
    if (!knew) setQueue([...queue, card.id]);
    setFlipped(false);
    setIndex(index + 1);
    if (knew && index + 1 >= queue.length) end(nextTally.knew + nextTally.again);
  };

  if (queue.length === 0) {
    return (
      <Screen header={<ScreenHeader title={t('cards.title')} backIcon={X} onBack={close} />}>
        <EmptyState
          icon={Layers}
          title={t('cards.allCaughtUp')}
          body={t('cards.nothingDue')}
          actionLabel={t('cards.studyEverything')}
          onAction={() => router.replace(`/flashcards/review?all=1${params.courseId ? `&courseId=${params.courseId}` : ''}`)}
        />
      </Screen>
    );
  }

  if (done) {
    return (
      <Screen header={<ScreenHeader title={t('cards.title')} backIcon={X} onBack={close} />} footer={<Button label={t('exam.done')} onPress={close} fullWidth />}>
        <Animated.View entering={ZoomIn.duration(400)} style={styles.doneWrap}>
          <View style={[styles.doneIcon, { backgroundColor: colors.successMuted }]}>
            <Trophy size={34} color={colors.success} />
          </View>
          <Text variant="title" align="center">
            {t('cards.sessionDoneTitle')}
          </Text>
          <Text variant="body" color="textSecondary" align="center">
            {t('cards.sessionDoneBody', { knew: tally.knew, again: tally.again })}
          </Text>
        </Animated.View>
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <ScreenHeader
          title={t('cards.progress', { current: index + 1, total: queue.length })}
          backIcon={X}
          onBack={() => {
            end(tally.knew + tally.again);
            close();
          }}
        />
      }
      footer={
        <View style={styles.footer}>
          <Button label={t('cards.again')} icon={RotateCcw} variant="secondary" onPress={() => answer(false)} disabled={!flipped} style={styles.flex} fullWidth testID="card-again" />
          <Button label={t('cards.knew')} icon={Check} onPress={() => answer(true)} disabled={!flipped} style={styles.flex} fullWidth testID="card-knew" />
        </View>
      }
    >
      <ProgressBar value={(index / queue.length) * 100} color={colors.secondary} height={4} />
      {card ? (
        <Animated.View key={`${card.id}-${index}`} entering={FadeIn.duration(250)}>
          <FlipCard
            front={card.front}
            back={card.back}
            flipped={flipped}
            onFlip={() => setFlipped(!flipped)}
            hint={t('cards.tapToFlip')}
            caption={unit ? `${course?.code} · ${unit.title}` : (course?.code ?? '')}
            isDemo={card.isDemo}
            accentColor={course ? accent(course.accent) : colors.primary}
          />
        </Animated.View>
      ) : null}
      <View style={[styles.legend, { backgroundColor: colors.backgroundElevated }]}>
        <Text variant="caption" color="textSecondary" align="center">
          {card ? t('cards.box', { box: card.box }) : ''} · {t('cards.knew')} {tally.knew} · {t('cards.again')} {tally.again}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footer: { flexDirection: 'row', gap: space.md },
  legend: { padding: space.sm, borderRadius: radius.sm },
  doneWrap: { alignItems: 'center', gap: space.md, paddingTop: space.huge },
  doneIcon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
});
