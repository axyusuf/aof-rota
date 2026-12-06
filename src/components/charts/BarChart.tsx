import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

export interface BarDatum {
  key: string;
  label: string;
  value: number;
}

/**
 * Single-series column chart. Thin bars with 4px rounded data-ends on a recessive baseline;
 * only the selected bar carries a value label (tap any column, default = last).
 */
export function BarChart({
  data,
  height = 140,
  color,
  barColors,
  formatValue = (v) => String(v),
  summaryLabel,
}: {
  data: BarDatum[];
  height?: number;
  color?: string;
  /** One color per bar (ordinal ramps); overrides `color`. */
  barColors?: string[];
  formatValue?: (v: number) => string;
  summaryLabel: string;
}) {
  const { colors } = useTheme();
  const [selected, setSelected] = useState(data.length - 1);
  const max = Math.max(1, ...data.map((d) => d.value));
  const plot = height - 22; // room for the value label above the tallest bar

  return (
    <View accessibilityLabel={summaryLabel} accessible>
      <View style={[styles.plot, { height, borderBottomColor: colors.borderStrong }]}>
        <View style={[styles.grid, { top: height - plot, borderTopColor: colors.border }]} />
        {/* The selected bar already prints its value; skip the gridline label when they'd collide. */}
        {data[selected]?.value !== max ? (
          <Text variant="micro" color="textTertiary" style={[styles.gridLabel, { top: height - plot - 15 }]}>
            {formatValue(max)}
          </Text>
        ) : null}
        {data.map((d, i) => {
          const isSel = i === selected;
          const h = d.value > 0 ? Math.max(4, (d.value / max) * plot) : 0;
          const fill = barColors?.[i] ?? color ?? colors.primary;
          return (
            <PressableScale
              key={d.key}
              onPress={() => setSelected(i)}
              accessibilityRole="button"
              accessibilityLabel={`${d.label}: ${formatValue(d.value)}`}
              pressedScale={1}
              style={styles.col}
            >
              {isSel ? (
                <Text variant="micro" color="text" style={styles.value} numberOfLines={1}>
                  {formatValue(d.value)}
                </Text>
              ) : null}
              <View
                style={[
                  styles.bar,
                  {
                    height: h,
                    backgroundColor: fill,
                    opacity: selected === -1 || isSel ? 1 : 0.55,
                  },
                ]}
              />
            </PressableScale>
          );
        })}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text key={d.key} variant="micro" color={i === selected ? 'text' : 'textTertiary'} align="center" style={styles.label} numberOfLines={1}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  grid: { position: 'absolute', left: 0, right: 0, borderTopWidth: StyleSheet.hairlineWidth, borderStyle: 'dashed' },
  gridLabel: { position: 'absolute', right: 0 },
  col: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  value: { marginBottom: 4 },
  bar: { width: '70%', maxWidth: 28, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  labels: { flexDirection: 'row', gap: space.sm, marginTop: space.xs },
  label: { flex: 1 },
});
