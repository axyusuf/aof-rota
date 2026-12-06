import { router, useLocalSearchParams } from 'expo-router';
import { BookOpen, CircleCheck, ClipboardCheck, Layers, NotebookPen, Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button, Card, DemoBadge, EmptyState, Screen, ScreenHeader, Text } from '@/components/ui';
import { useCourse } from '@/hooks/useStudyStats';
import { questionCount } from '@/services/content';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

export default function UnitScreen() {
  const { t } = useTranslation();
  const { colors, accent } = useTheme();
  const { id, unitId } = useLocalSearchParams<{ id: string; unitId: string }>();
  const course = useCourse(id);
  const done = useAppStore((s) => Boolean(s.completedUnits[unitId]));
  const cardCount = useAppStore((s) => s.flashcards.filter((f) => f.unitId === unitId).length);
  const setUnitDone = useAppStore((s) => s.setUnitDone);
  const setTutorContext = useAppStore((s) => s.setTutorContext);
  const unit = course?.units.find((u) => u.id === unitId);

  if (!course || !unit) {
    return (
      <Screen header={<ScreenHeader />}>
        <EmptyState icon={BookOpen} title={t('course.notFound')} actionLabel={t('errors.goHome')} onAction={() => router.replace('/')} />
      </Screen>
    );
  }

  const color = accent(course.accent);
  const qCount = questionCount({ unitId: unit.id });

  return (
    <Screen
      header={<ScreenHeader title={course.code} subtitle={course.name} />}
      footer={
        <Button
          label={done ? t('course.markUndone') : t('course.markDone')}
          icon={CircleCheck}
          variant={done ? 'secondary' : 'primary'}
          fullWidth
          onPress={() => setUnitDone(unit.id, !done)}
          testID="unit-toggle"
        />
      }
    >
      <Animated.View entering={FadeInDown.duration(400)} style={styles.head}>
        <View style={styles.headRow}>
          <Text variant="micro" upper style={{ color }}>
            {t('course.unitLabel', { order: unit.order })}
          </Text>
          {done ? (
            <View style={[styles.doneBadge, { backgroundColor: colors.secondaryMuted }]}>
              <CircleCheck size={12} color={colors.secondary} />
              <Text variant="micro" color="secondary" upper>
                {t('course.unitDone')}
              </Text>
            </View>
          ) : null}
          {unit.isDemo ? <DemoBadge long /> : null}
        </View>
        <Text variant="title" accessibilityRole="header">
          {unit.title}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(400)}>
        {unit.summary ? (
          <Card style={styles.summary}>
            <Text variant="body" style={styles.summaryText}>
              {unit.summary}
            </Text>
          </Card>
        ) : (
          <EmptyState icon={Sparkles} title={unit.title} body={t('course.noSummary')} compact />
        )}
      </Animated.View>

      {unit.keyPoints.length ? (
        <Animated.View entering={FadeInDown.delay(140).duration(400)} style={styles.section}>
          <Text variant="heading">{t('course.keyPoints')}</Text>
          {unit.keyPoints.map((p, i) => (
            <View key={i} style={styles.point}>
              <View style={[styles.pointDot, { backgroundColor: color }]} />
              <Text variant="body" style={styles.flex}>
                {p}
              </Text>
            </View>
          ))}
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.actions}>
        {qCount ? (
          <ActionCard
            icon={ClipboardCheck}
            title={t('course.unitTest')}
            body={t('course.unitTestBody', { count: qCount })}
            onPress={() => router.push(`/exam/setup?courseId=${course.id}&unitId=${unit.id}`)}
          />
        ) : null}
        <ActionCard
          icon={Sparkles}
          title={t('course.askAi')}
          body={t('tutor.suggestions.explain')}
          onPress={() => {
            setTutorContext({ courseId: course.id, unitId: unit.id });
            router.navigate('/tutor');
          }}
        />
        {cardCount ? (
          <ActionCard
            icon={Layers}
            title={t('course.unitCards')}
            body={t('cards.total', { count: cardCount })}
            onPress={() => router.push(`/flashcards/review?courseId=${course.id}&unitId=${unit.id}&all=1`)}
          />
        ) : null}
        <ActionCard
          icon={NotebookPen}
          title={t('course.noteAdd')}
          body={t('course.notePlaceholder')}
          onPress={() => router.push(`/course/${course.id}/note?unitId=${unit.id}`)}
        />
      </Animated.View>
    </Screen>
  );
}

function ActionCard({ icon: Icon, title, body, onPress }: { icon: typeof Sparkles; title: string; body: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Card onPress={onPress} style={styles.actionCard} accessibilityLabel={title}>
      <View style={[styles.actionIcon, { backgroundColor: colors.primaryMuted }]}>
        <Icon size={18} color={colors.primary} />
      </View>
      <View style={styles.flex}>
        <Text variant="bodyStrong">{title}</Text>
        <Text variant="caption" color="textSecondary" numberOfLines={1}>
          {body}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { gap: space.sm },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  doneBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.sm },
  summary: { padding: space.xl },
  summaryText: { lineHeight: 25 },
  section: { gap: space.md },
  point: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  pointDot: { width: 8, height: 8, borderRadius: 4, marginTop: 8 },
  actions: { gap: space.sm },
  actionCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  actionIcon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
