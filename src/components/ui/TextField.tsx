import { useState } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import i18n from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space, typeScale } from '@/theme/tokens';

import { Text } from './Text';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
}

export function TextField({ label, hint, error, optional, multiline, onFocus, onBlur, ...rest }: TextFieldProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;
  return (
    <View style={styles.wrap}>
      <View style={styles.labelRow}>
        <Text variant="caption" color="textSecondary">
          {label}
        </Text>
        {optional ? (
          <Text variant="micro" color="textTertiary">
            {t('common.optional')}
          </Text>
        ) : null}
      </View>
      <TextInput
        {...rest}
        aria-label={label}
        accessibilityLabel={label}
        multiline={multiline}
        placeholderTextColor={colors.textTertiary}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          typeScale.body,
          multiline && styles.multiline,
          { color: colors.text, backgroundColor: colors.backgroundElevated, borderColor },
        ]}
      />
      {error ? (
        <Text variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" color="textTertiary">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

/** TextField bound to react-hook-form. Error messages are i18n keys from the zod schemas. */
export function FormTextField<T extends FieldValues>({
  control,
  name,
  ...rest
}: Omit<TextFieldProps, 'value' | 'onChangeText' | 'error'> & { control: Control<T>; name: FieldPath<T> }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...rest}
          value={field.value == null ? '' : String(field.value)}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message ? translateError(fieldState.error.message) : undefined}
        />
      )}
    />
  );
}

/** Zod messages look like `validation.tooShort|min=2`; params after `|` feed interpolation. */
export function translateError(message: string): string {
  const [key, ...params] = message.split('|');
  const opts = Object.fromEntries(params.map((p) => p.split('=') as [string, string]));
  return (i18n.t as unknown as (k: string, o?: Record<string, string>) => string)(key, opts);
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs + 2 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  multiline: { minHeight: 120, textAlignVertical: 'top' },
});
