import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Chip, Text, translateError } from '@/components/ui';
import { space } from '@/theme/tokens';

const PRESETS = ['30', '45', '60', '90', '120', '180'];

/** Daily minutes picker; values are strings so the zod schema can validate the range. */
export function MinutesField<T extends FieldValues>({
  control,
  name,
  label,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
}) {
  const { t } = useTranslation();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={styles.wrap}>
          <Text variant="caption" color="textSecondary">
            {label}
          </Text>
          <View style={styles.row}>
            {PRESETS.map((p) => (
              <Chip
                key={p}
                label={t('common.minutes', { count: Number(p) })}
                selected={field.value === p}
                onPress={() => field.onChange(p)}
              />
            ))}
          </View>
          {fieldState.error?.message ? (
            <Text variant="caption" color="danger">
              {translateError(fieldState.error.message)}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
