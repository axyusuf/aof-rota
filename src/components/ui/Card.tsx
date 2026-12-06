import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

import { PressableScale } from './PressableScale';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  tone?: 'default' | 'elevated' | 'primary';
  accessibilityLabel?: string;
  testID?: string;
}

export function Card({ children, onPress, style, padded = true, tone = 'default', accessibilityLabel, testID }: CardProps) {
  const { colors } = useTheme();
  const bg = tone === 'primary' ? colors.primaryMuted : tone === 'elevated' ? colors.backgroundElevated : colors.card;
  const border = tone === 'primary' ? 'transparent' : colors.border;
  const base = [styles.card, { backgroundColor: bg, borderColor: border }, padded && styles.padded, style];
  if (!onPress) {
    return (
      <View style={base} testID={testID}>
        {children}
      </View>
    );
  }
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      pressedScale={0.985}
      style={base}
      testID={testID}
    >
      {children}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
  padded: { padding: space.lg },
});
