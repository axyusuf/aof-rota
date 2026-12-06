import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { typeScale, type ColorName, type TypeVariant } from '@/theme/tokens';

export interface TextProps extends RNTextProps {
  variant?: TypeVariant;
  color?: ColorName;
  align?: TextStyle['textAlign'];
  /** Uppercase with Turkish casing rules (i → İ). */
  upper?: boolean;
  tabular?: boolean;
}

export function Text({
  variant = 'body',
  color = 'text',
  align,
  upper,
  tabular,
  style,
  children,
  ...rest
}: TextProps) {
  const { colors } = useTheme();
  const content =
    upper && typeof children === 'string' ? children.toLocaleUpperCase('tr-TR') : children;
  return (
    <RNText
      {...rest}
      style={[
        typeScale[variant],
        { color: colors[color] },
        align ? { textAlign: align } : null,
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        style,
      ]}
    >
      {content}
    </RNText>
  );
}
