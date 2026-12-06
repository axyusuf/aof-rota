import { router } from 'expo-router';
import { ChevronDown, ChevronRight, Layers, Plus, Trash2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DemoBadge,
  EmptyState,
  IconButton,
  PressableScale,
  ProgressBar,
  Screen,
  ScreenHeader,
  Text,
} from '@/components/ui';
import { isDue, isMastered } from '@/lib/leitner';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

export default function FlashcardsScreen() {
  const { t } = useTranslation();
  const { colors, accent } = useTheme();
  const cards = useAppStore((s) => s.flashcards);
  const courses = useAppStore((s) => s.courses);
  const deleteFlashcard = useAppStore((s) => s.deleteFlashcard);
  const [open, setOpen] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const decks = useMemo(() => {
    const now = new Date();
    return courses
      .map((c) => {
        const list = cards.filter((f) => f.courseId === c.id);
        return {
          course: c,
          cards: list,
          due: list.filter((f) => isDue(f, now)).length,
          mastered: list.filter(isMastered).length,
        };
      })
      .filter((d) => d.cards.length > 0);
  }, [cards, courses]);
  const totalDue = decks.reduce((sum, d) => sum + d.due, 0);

  return (
    <Screen
      header={
        <ScreenHeader
          title={t('cards.title')}
          right={<IconButton icon={Plus} label={t('cards.create')} variant="tinted" onPress={() => router.push('/flashcards/new')} />}
        />
      }
    >
      <Card tone={totalDue ? 'primary' : 'default'} style={styles.dueCard}>
        <View style={[styles.dueIcon, { backgroundColor: totalDue ? colors.primary : colors.secondaryMuted }]}>
          <Layers size={22} color={totalDue ? colors.onPrimary : colors.secondary} />
        </View>
        <View style={styles.flex}>
          <Text variant="micro" color="textSecondary" upper>
            {t('cards.due')}
          </Text>
          <Text variant="heading">{totalDue ? t('cards.dueCount', { count: totalDue }) : t('cards.allCaughtUp')}</Text>
        </View>
        {totalDue ? <Button label={t('cards.studyAll')} size="sm" onPress={() => router.push('/flashcards/review')} testID="cards-study-due" /> : null}
      </Card>

      {decks.length === 0 ? (
        <EmptyState
          icon={Layers}
          title={t('cards.emptyTitle')}
          body={t('cards.emptyBody')}
          actionLabel={t('cards.create')}
          onAction={() => router.push('/flashcards/new')}
        />
      ) : (
        <View style={styles.list}>
          {decks.map(({ course, cards: list, due, mastered }) => {
            const color = accent(course.accent);
            const expanded = open === course.id;
            return (
              <Card key={course.id} style={styles.deck}>
                <PressableScale
                  onPress={() => setOpen(expanded ? null : course.id)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded }}
                  accessibilityLabel={course.name}
                  pressedScale={0.99}
                  style={styles.deckHead}
                >
                  <View style={[styles.deckDot, { backgroundColor: color }]} />
                  <View style={styles.flex}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {course.name}
                    </Text>
                    <Text variant="caption" color="textSecondary">
                      {t('cards.total', { count: list.length })} · {t('cards.mastered', { count: mastered })}
                    </Text>
                  </View>
                  {due ? <Badge label={String(due)} tone="primary" /> : null}
                  {expanded ? <ChevronDown size={18} color={colors.textTertiary} /> : <ChevronRight size={18} color={colors.textTertiary} />}
                </PressableScale>
                <ProgressBar value={(mastered / list.length) * 100} color={color} height={4} />
                <View style={styles.deckActions}>
                  <Button
                    label={t('cards.studyDeck')}
                    size="sm"
                    variant={due ? 'primary' : 'secondary'}
                    onPress={() => router.push(`/flashcards/review?courseId=${course.id}${due ? '' : '&all=1'}`)}
                  />
                  <Button label={t('cards.create')} size="sm" variant="ghost" icon={Plus} onPress={() => router.push(`/flashcards/new?courseId=${course.id}`)} />
                </View>
                {expanded ? (
                  <Animated.View entering={FadeIn.duration(200)} style={styles.cardList}>
                    {list.map((f) => (
                      <View key={f.id} style={[styles.cardRow, { borderTopColor: colors.border }]}>
                        <View style={styles.flex}>
                          <Text variant="bodyStrong" numberOfLines={1}>
                            {f.front}
                          </Text>
                          <Text variant="caption" color="textSecondary" numberOfLines={2}>
                            {f.back}
                          </Text>
                          <View style={styles.cardMeta}>
                            <Badge label={t('cards.box', { box: f.box })} tone={f.box >= 4 ? 'success' : 'neutral'} />
                            {f.isDemo ? <DemoBadge /> : null}
                          </View>
                        </View>
                        <IconButton icon={Trash2} label={t('common.delete')} size={16} color={colors.textTertiary} onPress={() => setPendingDelete(f.id)} />
                      </View>
                    ))}
                  </Animated.View>
                ) : null}
              </Card>
            );
          })}
        </View>
      )}

      <ConfirmDialog
        visible={pendingDelete !== null}
        title={t('cards.deleteTitle')}
        confirmLabel={t('common.delete')}
        destructive
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteFlashcard(pendingDelete);
          setPendingDelete(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dueCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  dueIcon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  list: { gap: space.md },
  deck: { gap: space.md },
  deckHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  deckDot: { width: 10, height: 10, borderRadius: 5 },
  deckActions: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  cardList: { marginTop: -space.xs },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.md, borderTopWidth: StyleSheet.hairlineWidth },
  cardMeta: { flexDirection: 'row', gap: space.sm, marginTop: space.xs },
});
