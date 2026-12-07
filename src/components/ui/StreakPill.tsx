import { Flame } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useTodayProgress } from '@/hooks/useStudyStats';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

import { Text } from './Text';

/** Compact header pill showing the user's current daily study streak with a Flame icon. */
export function StreakPill() {
  const { colors } = useTheme();
  const { streak } = useTodayProgress();
  const count = streak.current;
  const label = count > 0 ? `${count} Günlük Seri` : 'Seriyi Başlat';
  const iconColor = count > 0 ? colors.warning : colors.textSecondary;

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: count > 0 ? colors.warningMuted : colors.backgroundElevated,
          borderColor: count > 0 ? colors.warning : colors.border,
        },
      ]}
      accessibilityLabel={label}
    >
      <Flame size={14} color={iconColor} />
      <Text variant="micro" color={count > 0 ? 'warning' : 'textSecondary'} style={styles.text} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: space.sm + 2,
    paddingVertical: space.xs + 1,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: space.xs,
  },
  text: {
    fontWeight: '700',
  },
});
