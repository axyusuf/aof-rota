import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Chip, TextField, translateError } from '@/components/ui';
import { addDays, formatDateInput, toDateKey } from '@/lib/date';
import { space } from '@/theme/tokens';

const QUICK = [
  { days: 7, key: 'w1' },
  { days: 14, key: 'w2' },
  { days: 30, key: 'm1' },
  { days: 60, key: 'm2' },
] as const;

/**
 * Date entry that works the same on iOS, Android and web: type `GG.AA.YYYY` or tap a quick range.
 */
export function DateField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  optional,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  hint?: string;
  optional?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={styles.wrap}>
          <TextField
            label={label}
            hint={hint}
            optional={optional}
            value={String(field.value ?? '')}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            placeholder="GG.AA.YYYY"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            error={fieldState.error?.message ? translateError(fieldState.error.message) : undefined}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {QUICK.map((q) => {
              const value = formatDateInput(addDays(toDateKey(), q.days));
              return (
                <Chip key={q.days} label={t(`common.dateQuick.${q.key}`)} selected={field.value === value} onPress={() => field.onChange(value)} />
              );
            })}
          </ScrollView>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  chips: { gap: space.sm },
});
