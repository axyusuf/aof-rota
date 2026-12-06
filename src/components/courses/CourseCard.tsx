import { router } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Card, DemoBadge, IconButton, PressableScale, ProgressBar, Text } from '@/components/ui';
import { courseProgress } from '@/lib/stats';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { Course } from '@/types/models';

/**
 * Course summary. The tappable body and the delete action are siblings (never nested), so web
 * renders valid HTML and screen readers get two distinct controls.
 */
export function CourseCard({ course, compact, onDelete }: { course: Course; compact?: boolean; onDelete?: () => void }) {
  const { t } = useTranslation();
  const { colors, accent } = useTheme();
  const completed = useAppStore((s) => s.completedUnits);
  const pct = courseProgress(course, completed);
  const color = accent(course.accent);
  const next = [...course.units].sort((a, b) => a.order - b.order).find((u) => !completed[u.id]);

  return (
    <Card padded={false} style={compact ? styles.compact : undefined} testID={`course-card-${course.id}`}>
      <PressableScale
        onPress={() => router.push(`/course/${course.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`${course.name}, ${t('courses.progress', { value: pct })}`}
        pressedScale={0.985}
        style={styles.body}
      >
        <View style={styles.top}>
          <View style={[styles.code, { backgroundColor: color + '22' }]}>
            <Text variant="mono" style={{ color }} numberOfLines={1}>
              {course.code}
            </Text>
          </View>
          {course.isDemo ? <DemoBadge /> : null}
        </View>
        <Text variant="heading" numberOfLines={2} style={styles.name}>
          {course.name}
        </Text>
        {!compact ? (
          <Text variant="caption" color="textSecondary" numberOfLines={1}>
            {next ? next.title : t('course.unitDone')}
          </Text>
        ) : null}
        <View style={styles.progressRow}>
          <View style={styles.flex}>
            <ProgressBar value={pct} color={color} />
          </View>
          <Text variant="caption" color="textSecondary" tabular>
            %{pct}
          </Text>
        </View>
      </PressableScale>
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <Text variant="micro" color="textTertiary" style={styles.flex}>
          {t('courses.units', { count: course.units.length })}
        </Text>
        {onDelete ? (
          <IconButton icon={Trash2} label={`${t('common.delete')}: ${course.name}`} size={16} color={colors.textTertiary} onPress={onDelete} />
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  compact: { width: 220 },
  body: { padding: space.lg, paddingBottom: space.md },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  code: { paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.sm, flexShrink: 1 },
  name: { marginTop: space.md, minHeight: 23 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingLeft: space.lg,
    paddingRight: space.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  flex: { flex: 1 },
});
