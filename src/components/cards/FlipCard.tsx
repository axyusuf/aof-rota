import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { DemoBadge, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

export function FlipCard({
  front,
  back,
  flipped,
  onFlip,
  hint,
  caption,
  isDemo,
  accentColor,
}: {
  front: string;
  back: string;
  flipped: boolean;
  onFlip: () => void;
  hint: string;
  caption: string;
  isDemo?: boolean;
  accentColor: string;
}) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const rotation = useSharedValue(flipped ? 180 : 0);

  useEffect(() => {
    rotation.set(withTiming(flipped ? 180 : 0, { duration: reduced ? 0 : 380 }));
  }, [flipped, reduced, rotation]);

  const frontStyle = useAnimatedStyle(() => ({
    opacity: rotation.get() < 90 ? 1 : 0,
    transform: [{ perspective: 1200 }, { rotateY: `${rotation.get()}deg` }],
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: rotation.get() >= 90 ? 1 : 0,
    transform: [{ perspective: 1200 }, { rotateY: `${rotation.get() - 180}deg` }],
  }));

  const face = [styles.face, { backgroundColor: colors.card, borderColor: colors.border }];

  return (
    <PressableScale
      onPress={onFlip}
      accessibilityRole="button"
      accessibilityLabel={flipped ? back : front}
      accessibilityHint={hint}
      pressedScale={0.985}
      style={styles.wrap}
      testID="flip-card"
    >
      <Animated.View style={[face, frontStyle]} pointerEvents="none">
        <View style={styles.top}>
          <Text variant="micro" upper style={{ color: accentColor }}>
            {caption}
          </Text>
          {isDemo ? <DemoBadge /> : null}
        </View>
        <Text variant="title" align="center" style={styles.mainText}>
          {front}
        </Text>
        <Text variant="caption" color="textTertiary" align="center">
          {hint}
        </Text>
      </Animated.View>
      <Animated.View style={[face, styles.back, { borderColor: accentColor }, backStyle]} pointerEvents="none">
        <View style={styles.top}>
          <Text variant="micro" upper color="textSecondary">
            {front}
          </Text>
        </View>
        <Text variant="heading" align="center" style={styles.mainText}>
          {back}
        </Text>
        <View />
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 340 },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: space.xxl,
    justifyContent: 'space-between',
    backfaceVisibility: 'hidden',
  },
  back: { borderWidth: 2 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.sm },
  mainText: { paddingHorizontal: space.sm },
});
