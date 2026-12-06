import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

export interface LinePoint {
  key: string;
  label: string;
  /** 0-100 */
  value: number;
}

const PAD_LEFT = 34;
const PAD_Y = 12;

/**
 * Percent trend line on a fixed 0-100 scale: 2px line, 8px markers, recessive gridlines at
 * 0/50/100. Tap a point to read it; the latest point is selected by default.
 */
export function LineChart({ points, height = 160, color, summaryLabel }: { points: LinePoint[]; height?: number; color?: string; summaryLabel: string }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState(points.length - 1);
  const stroke = color ?? colors.primary;
  const plotW = Math.max(0, width - PAD_LEFT - 8);
  const plotH = height - PAD_Y * 2;
  const x = (i: number) => PAD_LEFT + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (v: number) => PAD_Y + (1 - v / 100) * plotH;
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const sel = points[selected];

  return (
    <View accessible accessibilityLabel={summaryLabel}>
      <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 ? (
          <Svg width={width} height={height}>
            {[0, 50, 100].map((g) => (
              <Line key={g} x1={PAD_LEFT} x2={width - 8} y1={y(g)} y2={y(g)} stroke={colors.border} strokeWidth={1} strokeDasharray={g === 0 ? undefined : '3 4'} />
            ))}
            <Path d={d} stroke={stroke} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            {points.map((p, i) => (
              <Circle
                key={p.key}
                cx={x(i)}
                cy={y(p.value)}
                r={i === selected ? 6 : 4}
                fill={i === selected ? stroke : colors.card}
                stroke={i === selected ? colors.card : stroke}
                strokeWidth={2}
              />
            ))}
          </Svg>
        ) : null}
        {[0, 50, 100].map((g) => (
          <Text key={g} variant="micro" color="textTertiary" style={[styles.axis, { top: y(g) - 8 }]}>
            %{g}
          </Text>
        ))}
        {width > 0
          ? points.map((p, i) => (
              <PressableScale
                key={p.key}
                onPress={() => setSelected(i)}
                accessibilityRole="button"
                accessibilityLabel={`${p.label}: %${p.value}`}
                pressedScale={1}
                style={[styles.hit, { left: x(i) - 18, top: y(p.value) - 18 }]}
              />
            ))
          : null}
      </View>
      {sel ? (
        <View style={styles.readout}>
          <View style={[styles.swatch, { backgroundColor: stroke }]} />
          <Text variant="caption" color="textSecondary" numberOfLines={1} style={styles.flex}>
            {sel.label}
          </Text>
          <Text variant="bodyStrong" tabular>
            %{sel.value}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  axis: { position: 'absolute', left: 0 },
  hit: { position: 'absolute', width: 36, height: 36 },
  readout: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm },
  swatch: { width: 10, height: 2, borderRadius: 1 },
});
