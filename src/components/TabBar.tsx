import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { ChartColumn, House, Library, Sparkles, UserRound, type LucideIcon } from 'lucide-react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale, Text } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, space } from '@/theme/tokens';

const ICONS: Record<string, LucideIcon> = {
  index: House,
  courses: Library,
  tutor: Sparkles,
  stats: ChartColumn,
  profile: UserRound,
};

/** Five-tab bar; the AI tutor sits in the middle as the product's signature feature. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          paddingBottom: Math.max(insets.bottom, space.sm),
          backgroundColor: colors.backgroundElevated,
          borderTopColor: colors.border,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const options = descriptors[route.key]?.options;
        const label = typeof options?.title === 'string' ? options.title : route.name;
        const Icon = ICONS[route.name] ?? House;
        const isTutor = route.name === 'tutor';
        return (
          <PressableScale
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            aria-selected={focused}
            accessibilityLabel={label}
            testID={`tab-${route.name}`}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) {
                if (Platform.OS !== 'web') void Haptics.selectionAsync();
                navigateToTab(route.key);
              }
            }}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            style={styles.item}
          >
            <View
              style={[
                styles.iconWrap,
                isTutor && { backgroundColor: focused ? colors.primary : colors.primaryMuted },
                !isTutor && focused && { backgroundColor: colors.primaryMuted },
              ]}
            >
              <Icon
                size={21}
                strokeWidth={focused ? 2.4 : 2}
                color={isTutor ? (focused ? colors.onPrimary : colors.primary) : focused ? colors.primary : colors.textTertiary}
              />
            </View>
            <Text variant="micro" color={focused ? 'text' : 'textTertiary'} numberOfLines={1} style={styles.label}>
              {label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: space.sm,
    paddingHorizontal: space.xs,
  },
  item: { flex: 1, alignItems: 'center', gap: 3, minHeight: layout.minTouchTarget },
  iconWrap: { width: 46, height: 30, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 10, letterSpacing: 0.2 },
});
