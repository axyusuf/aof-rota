import { StyleSheet, View } from 'react-native';

import type { HeatmapCell } from '@/lib/stats';
import { useTheme } from '@/theme/ThemeProvider';

/** 12-week (84 days) study intensity grid. */
export function Heatmap({ cells, summaryLabel }: { cells: HeatmapCell[]; summaryLabel: string }) {
  const { colors } = useTheme();
  const weeks: HeatmapCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  const levelColor = (level: HeatmapCell['level']) => {
    if (level === 0) return colors.backgroundElevated;
    if (level === 1) return colors.primaryMuted;
    if (level === 2) return `${colors.primary}66`;
    if (level === 3) return `${colors.primary}AA`;
    return colors.primary;
  };

  return (
    <View style={styles.grid} accessible accessibilityLabel={summaryLabel}>
      {weeks.map((week, wi) => (
        <View key={wi} style={styles.col}>
          {week.map((cell) => (
            <View
              key={cell.date}
              style={[styles.cell, { backgroundColor: levelColor(cell.level), borderColor: colors.border }]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  col: { flex: 1, gap: 4 },
  cell: { aspectRatio: 1, borderRadius: 4, borderWidth: StyleSheet.hairlineWidth },
});
