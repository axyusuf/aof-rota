import { Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, radius, space } from '@/theme/tokens';

/** `**bold**` inside a line. */
function inline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <Text key={`${keyPrefix}-${i}`} variant="bodyStrong" style={styles.bold}>
        {part.slice(2, -2)}
      </Text>
    ) : (
      <Fragment key={`${keyPrefix}-${i}`}>{part}</Fragment>
    ),
  );
}

/**
 * Renders the small Markdown subset the tutor uses: `## heading`, `- bullet`, `1. item`,
 * `> tip` and `**bold**`. Anything else is a paragraph, so model output never breaks layout.
 */
export function Markdown({ source }: { source: string }) {
  const { colors } = useTheme();
  const blocks: ReactNode[] = [];
  source.split('\n').forEach((raw, i) => {
    const line = raw.trimEnd();
    const key = `l${i}`;
    if (!line.trim()) return;
    if (line.startsWith('## ') || line.startsWith('# ')) {
      blocks.push(
        <Text key={key} variant="heading" style={styles.heading}>
          {line.replace(/^#+\s/, '')}
        </Text>,
      );
    } else if (line.startsWith('> ')) {
      blocks.push(
        <View key={key} style={[styles.callout, { backgroundColor: colors.secondaryMuted, borderLeftColor: colors.secondary }]}>
          <Text variant="caption">{inline(line.slice(2), key)}</Text>
        </View>,
      );
    } else if (/^[-*]\s/.test(line)) {
      blocks.push(
        <View key={key} style={styles.listRow}>
          <View style={[styles.bullet, { backgroundColor: colors.primary }]} />
          <Text variant="body" style={styles.flex}>
            {inline(line.slice(2), key)}
          </Text>
        </View>,
      );
    } else if (/^\d+\.\s/.test(line)) {
      const [, num, rest] = /^(\d+)\.\s(.*)$/.exec(line) ?? [];
      blocks.push(
        <View key={key} style={styles.listRow}>
          <Text variant="mono" color="primary" style={styles.num}>
            {num}.
          </Text>
          <Text variant="body" style={styles.flex}>
            {inline(rest ?? '', key)}
          </Text>
        </View>,
      );
    } else {
      blocks.push(
        <Text key={key} variant="body">
          {inline(line, key)}
        </Text>,
      );
    }
  });
  return <View style={styles.wrap}>{blocks}</View>;
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  flex: { flex: 1 },
  heading: { marginTop: 2 },
  bold: { fontFamily: fonts.bodyBold },
  callout: { borderLeftWidth: 3, padding: space.md, borderRadius: radius.sm },
  listRow: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 9 },
  num: { minWidth: 20, marginTop: 2 },
});
