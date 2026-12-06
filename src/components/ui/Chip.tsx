import type { LucideIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, space, type ColorName } from '@/theme/tokens';

import { PressableScale } from './PressableScale';
import { Text } from './Text';

export function Chip({
  label,
  selected,
  onPress,
  icon: Icon,
  color,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  color?: string;
}) {
  const { colors } = useTheme();
  const tint = color ?? colors.primary;
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected }}
      aria-selected={selected}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? tint : colors.card,
          borderColor: selected ? tint : colors.border,
        },
      ]}
    >
      {Icon ? <Icon size={15} color={selected ? colors.onPrimary : tint} strokeWidth={2.2} /> : null}
      <Text variant="caption" style={{ color: selected ? colors.onPrimary : colors.text }} numberOfLines={1}>
        {label}
      </Text>
    </PressableScale>
  );
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'secondary' | 'warning' | 'danger' | 'success' | 'neutral' }) {
  const { colors } = useTheme();
  const map: Record<typeof tone, [ColorName, ColorName]> = {
    primary: ['primaryMuted', 'primary'],
    secondary: ['secondaryMuted', 'secondary'],
    warning: ['warningMuted', 'warning'],
    danger: ['dangerMuted', 'danger'],
    success: ['successMuted', 'success'],
    neutral: ['border', 'textSecondary'],
  };
  const [bg, fg] = map[tone];
  return (
    <View style={[styles.badge, { backgroundColor: colors[bg] }]}>
      <Text variant="micro" color={fg} upper numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/** Marks sample content; required by the brief so demo data is never mistaken for official material. */
export function DemoBadge({ long }: { long?: boolean }) {
  const { t } = useTranslation();
  return <Badge label={long ? t('common.demoContent') : t('common.demo')} tone="warning" />;
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    minHeight: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
});
