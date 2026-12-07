import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeProvider';
import { layout, space } from '@/theme/tokens';

import { IconButton } from './Button';
import { Text } from './Text';

export interface ScreenProps {
  children: ReactNode;
  /** Wrap content in a ScrollView (default). */
  scroll?: boolean;
  /** Extra space at the bottom, e.g. above a sticky footer. */
  bottomInset?: number;
  contentStyle?: StyleProp<ViewStyle>;
  header?: ReactNode;
  footer?: ReactNode;
  /** Top safe-area padding; tab screens and stack screens both draw their own header. */
  edgeTop?: boolean;
  keyboard?: boolean;
}

export function Screen({
  children,
  scroll = true,
  bottomInset = 0,
  contentStyle,
  header,
  footer,
  edgeTop = true,
  keyboard,
}: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const content = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.content, { paddingBottom: space.huge + bottomInset }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.content, contentStyle]}>{children}</View>
  );
  const body = (
    <View style={[styles.flex, { backgroundColor: colors.background, paddingTop: edgeTop ? insets.top : 0 }]}>
      {header}
      {content}
      {footer ? (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, space.lg), borderTopColor: colors.border, backgroundColor: colors.background },
          ]}
        >
          <View style={styles.inner}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
  if (!keyboard) return body;
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {body}
    </KeyboardAvoidingView>
  );
}

/** Header for pushed stack screens: back button, title, optional trailing action. */
export function ScreenHeader({
  title,
  subtitle,
  right,
  onBack,
  backIcon,
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  onBack?: () => void;
  backIcon?: typeof ChevronLeft;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      <IconButton
        icon={backIcon ?? ChevronLeft}
        label={t('common.back')}
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        size={24}
      />
      <View style={styles.headerTitle}>
        {title ? (
          <Text variant="subheading" numberOfLines={1} align="center">
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text variant="micro" color="textSecondary" numberOfLines={1} align="center">
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

/** Big title block used at the top of tab screens. */
export function PageTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={styles.pageTitle}>
      <View style={styles.flex}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="textSecondary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: layout.screenPadding, paddingTop: space.sm },
  inner: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center', gap: space.xxl },
  footer: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.sm,
    minHeight: 52,
  },
  headerTitle: { flex: 1, alignItems: 'center', paddingHorizontal: space.sm },
  headerRight: { minWidth: layout.minTouchTarget, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: space.sm, paddingRight: space.xs },
  pageTitle: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.md },
});
