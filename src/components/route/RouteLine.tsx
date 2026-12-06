import { Check, Flag } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

export type StopState = 'done' | 'current' | 'todo';

/**
 * The signature element: study progress drawn as a transit line toward the exam.
 * Travelled track is teal, the road ahead is a quiet rail, the exam is the terminal flag.
 */
export function RouteLine({ stops, endLabel, startLabel }: { stops: StopState[]; endLabel?: string; startLabel?: string }) {
  const { colors } = useTheme();
  // Many units: draw compact dots so the line always fits one row.
  const dense = stops.length > 10;
  const dot = dense ? 10 : 14;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.row}>
        {stops.map((s, i) => (
          <View key={i} style={styles.segment}>
            <View
              style={[
                styles.track,
                { backgroundColor: s === 'done' ? colors.secondary : colors.border },
                i === 0 && styles.trackStart,
              ]}
            />
            <View
              style={[
                styles.stop,
                { width: dot, height: dot, borderRadius: dot / 2 },
                s === 'done' && { backgroundColor: colors.secondary, borderColor: colors.secondary },
                s === 'current' && {
                  backgroundColor: colors.background,
                  borderColor: colors.primary,
                  borderWidth: 3,
                  width: dot + 4,
                  height: dot + 4,
                  borderRadius: (dot + 4) / 2,
                },
                s === 'todo' && { backgroundColor: colors.card, borderColor: colors.borderStrong },
              ]}
            >
              {s === 'done' && !dense ? <Check size={9} color={colors.background} strokeWidth={4} /> : null}
            </View>
          </View>
        ))}
        <View style={styles.segment}>
          <View style={[styles.track, { backgroundColor: colors.border }]} />
          <View style={[styles.terminal, { backgroundColor: colors.primary }]}>
            <Flag size={13} color={colors.onPrimary} strokeWidth={2.6} />
          </View>
        </View>
      </View>
      {startLabel || endLabel ? (
        <View style={styles.labels}>
          <Text variant="micro" color="textTertiary" upper>
            {startLabel ?? ''}
          </Text>
          <Text variant="micro" color="textSecondary" upper>
            {endLabel ?? ''}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

/** Vertical station used for unit lists: the same line, turned 90°. */
export function RouteStation({
  state,
  first,
  last,
  children,
}: {
  state: StopState;
  first?: boolean;
  last?: boolean;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.station}>
      <View style={styles.rail}>
        <View style={[styles.railTop, { backgroundColor: first ? 'transparent' : state === 'done' ? colors.secondary : colors.border }]} />
        <View
          style={[
            styles.node,
            state === 'done' && { backgroundColor: colors.secondary, borderColor: colors.secondary },
            state === 'current' && { backgroundColor: colors.background, borderColor: colors.primary, borderWidth: 3 },
            state === 'todo' && { backgroundColor: colors.card, borderColor: colors.borderStrong },
          ]}
        >
          {state === 'done' ? <Check size={11} color={colors.background} strokeWidth={3.5} /> : null}
        </View>
        <View style={[styles.railBottom, { backgroundColor: last ? 'transparent' : state === 'done' ? colors.secondary : colors.border }]} />
      </View>
      <View style={styles.stationBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: 30 },
  segment: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  track: { flex: 1, height: 4, borderRadius: 2 },
  trackStart: { opacity: 0.6 },
  stop: { borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  terminal: { width: 28, height: 28, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.xs },
  station: { flexDirection: 'row', alignItems: 'stretch' },
  rail: { width: 28, alignItems: 'center' },
  railTop: { width: 3, height: 22 },
  railBottom: { width: 3, flex: 1 },
  node: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  stationBody: { flex: 1, paddingLeft: space.sm, paddingBottom: space.md },
});
