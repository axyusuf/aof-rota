import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Card, PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { space } from '@/theme/tokens';

/** Card wrapper for one chart: title, optional total, and a table view of the same numbers. */
export function ChartCard({
  title,
  meta,
  rows,
  children,
}: {
  title: string;
  meta?: string;
  rows?: { label: string; value: string }[];
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [table, setTable] = useState(false);
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <View style={styles.flex}>
          <Text variant="heading">{title}</Text>
          {meta ? (
            <Text variant="caption" color="textSecondary">
              {meta}
            </Text>
          ) : null}
        </View>
        {rows?.length ? (
          <PressableScale onPress={() => setTable(!table)} accessibilityRole="button" hitSlop={8}>
            <Text variant="caption" color="primary">
              {table ? t('stats.showChart') : t('stats.showTable')}
            </Text>
          </PressableScale>
        ) : null}
      </View>
      {table && rows ? (
        <View accessibilityRole="list">
          {rows.map((r) => (
            <View key={r.label} style={[styles.row, { borderBottomColor: colors.border }]}>
              <Text variant="caption" color="textSecondary" style={styles.flex} numberOfLines={1}>
                {r.label}
              </Text>
              <Text variant="caption" tabular>
                {r.value}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        children
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: space.lg },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  row: { flexDirection: 'row', paddingVertical: space.sm, borderBottomWidth: StyleSheet.hairlineWidth, gap: space.md },
});
