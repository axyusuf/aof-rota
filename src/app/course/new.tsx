import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { CatalogPicker } from '@/components/courses/CatalogPicker';
import { Button, FormTextField, PressableScale, Screen, ScreenHeader, Text } from '@/components/ui';
import { catalogCourseId } from '@/data/catalog';
import { courseSchema, splitUnitTitles, type CourseForm } from '@/schemas/forms';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { courseAccentKeys, space } from '@/theme/tokens';

export default function NewCourseScreen() {
  const { t } = useTranslation();
  const { colors, accent } = useTheme();
  const addCourse = useAppStore((s) => s.addCourse);
  const addCatalogCourses = useAppStore((s) => s.addCatalogCourses);
  const courses = useAppStore((s) => s.courses);
  const addedCodes = courses.map((c) => c.catalogCode).filter((c): c is string => Boolean(c));
  const addedIds = courses.map((c) => c.id);
  const { control, handleSubmit } = useForm<CourseForm>({
    resolver: zodResolver(courseSchema),
    defaultValues: { name: '', code: '', accent: 'sky', units: '' },
  });

  const onSubmit = handleSubmit((v) => {
    const id = addCourse({ name: v.name, code: v.code, accent: v.accent, unitTitles: splitUnitTitles(v.units) });
    router.replace(`/course/${id}`);
  });

  return (
    <Screen
      keyboard
      header={<ScreenHeader title={t('courses.newTitle')} backIcon={X} />}
      footer={<Button label={t('common.save')} icon={Check} onPress={onSubmit} fullWidth testID="course-save" />}
    >
      <View style={styles.section}>
        <Text variant="heading" accessibilityRole="header">
          {t('courses.catalogTitle')}
        </Text>
        <Text variant="caption" color="textSecondary">
          {t('courses.catalogBody')}
        </Text>
        <CatalogPicker
          mode="add"
          addedCodes={addedCodes}
          addedIds={addedIds}
          onAdd={(codeOrId, semester) => {
            addCatalogCourses([codeOrId], semester != null ? { [codeOrId]: semester } : undefined);
            const targetId = codeOrId.startsWith('demo-') ? codeOrId : catalogCourseId(codeOrId);
            router.replace(`/course/${targetId}`);
          }}
        />
      </View>

      <View style={styles.form}>
        <Text variant="heading" accessibilityRole="header">
          {t('courses.customTitle')}
        </Text>
        <FormTextField control={control} name="name" label={t('courses.nameLabel')} placeholder={t('courses.namePlaceholder')} />
        <FormTextField
          control={control}
          name="code"
          label={t('courses.codeLabel')}
          placeholder={t('courses.codePlaceholder')}
          autoCapitalize="characters"
        />
        <Controller
          control={control}
          name="accent"
          render={({ field }) => (
            <View style={styles.accentWrap}>
              <Text variant="caption" color="textSecondary">
                {t('courses.accentLabel')}
              </Text>
              <View style={styles.accents} accessibilityRole="radiogroup">
                {courseAccentKeys.map((key) => {
                  const selected = field.value === key;
                  return (
                    <PressableScale
                      key={key}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      aria-checked={selected}
                      accessibilityLabel={t(`courses.accents.${key}`)}
                      onPress={() => field.onChange(key)}
                      style={[
                        styles.swatch,
                        { backgroundColor: accent(key), borderColor: selected ? colors.text : 'transparent' },
                      ]}
                    >
                      {selected ? <Check size={16} color={colors.background} strokeWidth={3} /> : null}
                    </PressableScale>
                  );
                })}
              </View>
            </View>
          )}
        />
        <FormTextField
          control={control}
          name="units"
          label={t('courses.unitsLabel')}
          hint={t('courses.unitsHint')}
          placeholder={t('courses.unitsPlaceholder')}
          multiline
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: space.md },
  form: { gap: space.xl },
  accentWrap: { gap: space.sm },
  accents: { flexDirection: 'row', gap: space.md, flexWrap: 'wrap' },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
});
