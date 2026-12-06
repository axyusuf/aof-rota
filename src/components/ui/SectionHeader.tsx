import { StyleSheet, View } from 'react-native';

import { space } from '@/theme/tokens';

import { PressableScale } from './PressableScale';
import { Text } from './Text';

export function SectionHeader({ title, actionLabel, onAction }: { title: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.row}>
      <Text variant="heading" accessibilityRole="header" style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {actionLabel && onAction ? (
        <PressableScale onPress={onAction} accessibilityRole="button" hitSlop={10}>
          <Text variant="caption" color="primary">
            {actionLabel}
          </Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: -space.sm },
  title: { flex: 1 },
});
