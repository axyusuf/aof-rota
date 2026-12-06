import { Check, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { DemoBadge, PressableScale, Text } from '@/components/ui';
import type { CatalogEntry } from '@/data/demo/courses';
import { questionCount } from '@/services/content';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

/**
 * One catalog course. `mode="select"` is a checkbox row (onboarding);
 * `mode="add"` is a one-tap add row (Derslerim → Ders ekle).
 */
export function CatalogCourseRow({
  entry,
  mode,
  selected,
  onPress,
}: {
  entry: CatalogEntry;
  mode: 'select' | 'add';
  selected?: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { colors, accent } = useTheme();
  const color = accent(entry.accent);
  const meta = `${t('onboarding.units', { count: entry.unitCount })} · ${t('onboarding.questions', { count: questionCount({ courseId: entry.id }) })}`;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole={mode === 'select' ? 'checkbox' : 'button'}
      accessibilityState={mode === 'select' ? { checked: selected } : undefined}
      aria-checked={mode === 'select' ? selected : undefined}
      accessibilityLabel={mode === 'select' ? `${entry.name}, ${meta}` : `${t('courses.catalogAdd')}: ${entry.name}`}
      pressedScale={0.985}
      testID={`catalog-${entry.id}`}
      style={[
        styles.row,
        {
          backgroundColor: selected ? colors.primaryMuted : colors.card,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <View style={[styles.stripe, { backgroundColor: color }]} />
      <View style={styles.body}>
        <View style={styles.top}>
          <Text variant="mono" style={{ color }} numberOfLines={1}>
            {entry.code}
          </Text>
          {entry.isDemo ? <DemoBadge /> : null}
        </View>
        <Text variant="heading" numberOfLines={2}>
          {entry.name}
        </Text>
        <Text variant="caption" color="textSecondary">
          {meta}
        </Text>
      </View>
      {mode === 'select' ? (
        <View
          style={[
            styles.check,
            selected ? { backgroundColor: colors.primary, borderColor: colors.primary } : { borderColor: colors.borderStrong },
          ]}
        >
          {selected ? <Check size={16} color={colors.onPrimary} strokeWidth={3} /> : null}
        </View>
      ) : (
        <View style={[styles.addPill, { backgroundColor: colors.primaryMuted }]}>
          <Plus size={16} color={colors.primary} strokeWidth={2.4} />
          <Text variant="caption" color="primary">
            {t('courses.catalogAdd')}
          </Text>
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
    paddingRight: space.lg,
  },
  stripe: { width: 5, alignSelf: 'stretch' },
  body: { flex: 1, gap: 4, padding: space.lg },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  check: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
});
