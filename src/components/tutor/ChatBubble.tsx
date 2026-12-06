import { router, type Href } from 'expo-router';
import { ArrowRight, Play, Sparkles } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Badge, Button, Skeleton, Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { ChatMessage } from '@/types/models';

import { Markdown } from './Markdown';

export function ChatBubble({ message, onStartQuiz }: { message: ChatMessage; onStartQuiz: (m: ChatMessage) => void }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const mine = message.role === 'user';

  if (mine) {
    return (
      <Animated.View entering={FadeInUp.duration(220)} style={[styles.user, { backgroundColor: colors.primary }]}>
        <Text variant="body" style={{ color: colors.onPrimary }}>
          {message.content}
        </Text>
      </Animated.View>
    );
  }

  return (
    <Animated.View entering={FadeInUp.duration(260)} style={styles.assistantRow}>
      <View style={[styles.avatar, { backgroundColor: colors.primaryMuted }]}>
        <Sparkles size={14} color={colors.primary} />
      </View>
      <View style={[styles.assistant, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {message.isMock ? <Badge label={t('tutor.mockBadge')} tone="warning" /> : null}
        <Markdown source={message.content} />
        {message.quiz?.length ? (
          <Button
            label={t('tutor.startQuiz', { count: message.quiz.length })}
            icon={Play}
            size="sm"
            onPress={() => onStartQuiz(message)}
            style={styles.action}
            testID="tutor-start-quiz"
          />
        ) : null}
        {message.actions?.map((a) => (
          <Button
            key={a.href}
            label={a.label}
            iconRight={ArrowRight}
            size="sm"
            variant="secondary"
            onPress={() => router.push(a.href as Href)}
            style={styles.action}
          />
        ))}
      </View>
    </Animated.View>
  );
}

export function TypingBubble() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <View style={styles.assistantRow} accessibilityLabel={t('tutor.thinking')} accessibilityLiveRegion="polite">
      <View style={[styles.avatar, { backgroundColor: colors.primaryMuted }]}>
        <Sparkles size={14} color={colors.primary} />
      </View>
      <View style={[styles.assistant, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text variant="caption" color="textSecondary">
          {t('tutor.thinking')}
        </Text>
        <Skeleton width="85%" height={12} />
        <Skeleton width="60%" height={12} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  user: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.lg,
    borderBottomRightRadius: 4,
  },
  assistantRow: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start', maxWidth: '100%' },
  avatar: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  assistant: {
    flex: 1,
    padding: space.lg,
    borderRadius: radius.lg,
    borderTopLeftRadius: 4,
    borderWidth: StyleSheet.hairlineWidth,
    gap: space.sm,
  },
  action: { marginTop: space.xs },
});
