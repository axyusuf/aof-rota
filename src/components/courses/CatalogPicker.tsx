import { ArrowLeft, Check, ChevronRight, Plus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Badge, Card, Chip, PressableScale, Text, TextField } from '@/components/ui';
import {
  getCatalogCourse,
  getProgram,
  PROGRAMS,
  searchCatalog,
  searchPrograms,
  type CatalogCourse,
  type CatalogProgram,
} from '@/data/catalog';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';

interface CatalogPickerProps {
  mode: 'select' | 'add';
  selected?: string[];
  addedCodes?: string[];
  addedIds?: string[];
  onToggle?: (code: string, semester: number | null) => void;
  onToggleMany?: (codes: string[], select: boolean, semester: number | null) => void;
  onAdd?: (codeOrId: string, semester: number | null) => void;
}

/**
 * Shared Anadolu AÖF catalog browser (67 programs, 1,143 courses) + demo starter courses.
 * Used in both Onboarding (multi-select) and New Course (one-tap add).
 */
export function CatalogPicker({
  mode,
  selected = [],
  addedCodes = [],
  onToggle,
  onToggleMany,
  onAdd,
}: CatalogPickerProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [programId, setProgramId] = useState<string | null>(null);
  const [semester, setSemester] = useState<number>(1);
  const [showAllPrograms, setShowAllPrograms] = useState(false);

  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const addedCodeSet = useMemo(() => new Set(addedCodes), [addedCodes]);

  const activeProgram: CatalogProgram | undefined = useMemo(
    () => (programId ? getProgram(programId) : undefined),
    [programId],
  );

  const matchedPrograms = useMemo(() => searchPrograms(query), [query]);
  const matchedCourses = useMemo(
    () => (query.trim().length >= 2 && !activeProgram ? searchCatalog(query, 25) : []),
    [query, activeProgram],
  );

  const semesterCourses = useMemo(() => {
    if (!activeProgram) return [];
    const sem = activeProgram.semesters.find((s) => s.n === semester) ?? activeProgram.semesters[0];
    if (!sem) return [];
    return sem.courses
      .map((c) => getCatalogCourse(c.code))
      .filter((c): c is CatalogCourse => Boolean(c));
  }, [activeProgram, semester]);

  const activeSemesterNumber = useMemo(() => {
    if (!activeProgram) return 1;
    return activeProgram.semesters.find((s) => s.n === semester)?.n ?? activeProgram.semesters[0]?.n ?? 1;
  }, [activeProgram, semester]);

  const allSemesterSelected =
    mode === 'select' &&
    semesterCourses.length > 0 &&
    semesterCourses.every((c) => selectedSet.has(c.code));

  const visiblePrograms = showAllPrograms || query.trim().length > 0 ? matchedPrograms : matchedPrograms.slice(0, 12);

  const renderCourseRow = (course: CatalogCourse, sem: number | null) => {
    const isAdded = addedCodeSet.has(course.code);
    const isSelected = selectedSet.has(course.code);
    const unitLabel = course.units.length
      ? t('onboarding.units', { count: course.units.length })
      : t('onboarding.units', { count: 8 });
    return (
      <PressableScale
        key={course.code}
        disabled={mode === 'add' && isAdded}
        onPress={() => {
          if (mode === 'select') onToggle?.(course.code, sem);
          else if (!isAdded) onAdd?.(course.code, sem);
        }}
        accessibilityRole={mode === 'select' ? 'checkbox' : 'button'}
        accessibilityState={mode === 'select' ? { checked: isSelected } : { disabled: isAdded }}
        pressedScale={0.985}
        style={[
          styles.courseRow,
          {
            backgroundColor: isSelected ? colors.primaryMuted : colors.card,
            borderColor: isSelected ? colors.primary : colors.border,
            opacity: mode === 'add' && isAdded ? 0.55 : 1,
          },
        ]}
      >
        <View style={styles.courseInfo}>
          <View style={styles.courseTop}>
            <Text variant="mono" color="primary" numberOfLines={1}>
              {course.code}
            </Text>
            <Text variant="caption" color="textTertiary">
              · {unitLabel}
            </Text>
          </View>
          <Text variant="bodyStrong" numberOfLines={2}>
            {course.name}
          </Text>
        </View>
        {mode === 'select' ? (
          <View
            style={[
              styles.check,
              isSelected
                ? { backgroundColor: colors.primary, borderColor: colors.primary }
                : { borderColor: colors.borderStrong },
            ]}
          >
            {isSelected ? <Check size={15} color={colors.onPrimary} strokeWidth={3} /> : null}
          </View>
        ) : isAdded ? (
          <Badge label={t('catalog.addedBadge')} tone="secondary" />
        ) : (
          <View style={[styles.addPill, { backgroundColor: colors.primaryMuted }]}>
            <Plus size={15} color={colors.primary} strokeWidth={2.4} />
            <Text variant="caption" color="primary">
              {t('courses.catalogAdd')}
            </Text>
          </View>
        )}
      </PressableScale>
    );
  };

  if (activeProgram) {
    return (
      <View style={styles.wrap}>
        <PressableScale
          onPress={() => setProgramId(null)}
          accessibilityRole="button"
          style={styles.backRow}
        >
          <ArrowLeft size={16} color={colors.primary} />
          <Text variant="caption" color="primary">
            {t('catalog.allPrograms')}
          </Text>
        </PressableScale>

        <View style={styles.programHead}>
          <Text variant="heading">{activeProgram.name}</Text>
          <View style={styles.badges}>
            <Badge label={t(`catalog.${activeProgram.level}`)} tone="primary" />
            {activeProgram.passive ? <Badge label={t('catalog.passiveBadge')} tone="neutral" /> : null}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {activeProgram.semesters.map((s) => (
            <Chip
              key={s.n}
              label={t('catalog.semester', { n: s.n })}
              selected={activeSemesterNumber === s.n}
              onPress={() => setSemester(s.n)}
            />
          ))}
        </ScrollView>

        {mode === 'select' && semesterCourses.length > 0 ? (
          <PressableScale
            onPress={() =>
              onToggleMany?.(
                semesterCourses.map((c) => c.code),
                !allSemesterSelected,
                activeSemesterNumber,
              )
            }
            accessibilityRole="button"
            style={styles.selectAllBtn}
          >
            <Text variant="caption" color="primary">
              {allSemesterSelected ? t('catalog.clearSemester') : t('catalog.selectSemester')}
            </Text>
          </PressableScale>
        ) : null}

        <View style={styles.list}>
          {semesterCourses.map((c) => renderCourseRow(c, activeSemesterNumber))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <TextField
        label={t('catalog.searchLabel')}
        placeholder={t('catalog.searchPlaceholder')}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
      />

      {matchedCourses.length > 0 ? (
        <View style={styles.section}>
          <Text variant="caption" color="textSecondary">
            {t('catalog.coursesFound', { count: matchedCourses.length })}
          </Text>
          <View style={styles.list}>{matchedCourses.map((c) => renderCourseRow(c, null))}</View>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text variant="caption" color="textSecondary">
          {t('catalog.programsTitle')} ({PROGRAMS.length})
        </Text>
        {visiblePrograms.length === 0 ? (
          <Card>
            <Text variant="caption" color="textSecondary">
              {t('catalog.noResults')}
            </Text>
          </Card>
        ) : (
          <View style={styles.list}>
            {visiblePrograms.map((p) => (
              <PressableScale
                key={p.id}
                onPress={() => {
                  setProgramId(p.id);
                  setSemester(p.semesters[0]?.n ?? 1);
                }}
                accessibilityRole="button"
                pressedScale={0.985}
                style={[styles.programRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={styles.courseInfo}>
                  <Text variant="bodyStrong" numberOfLines={1}>
                    {p.name}
                  </Text>
                  <View style={styles.badges}>
                    <Text variant="caption" color="textSecondary">
                      {t(`catalog.${p.level}`)} · {t('courses.subtitle', { count: p.courseCount })}
                    </Text>
                    {p.passive ? <Badge label={t('catalog.passiveBadge')} tone="neutral" /> : null}
                  </View>
                </View>
                <ChevronRight size={18} color={colors.textTertiary} />
              </PressableScale>
            ))}
            {!showAllPrograms && query.trim().length === 0 && matchedPrograms.length > 12 ? (
              <PressableScale
                onPress={() => setShowAllPrograms(true)}
                accessibilityRole="button"
                style={styles.showMore}
              >
                <Text variant="caption" color="primary">
                  {t('common.seeAll')} ({matchedPrograms.length})
                </Text>
              </PressableScale>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.lg },
  section: { gap: space.sm },
  list: { gap: space.sm },
  chips: { gap: space.sm, paddingVertical: 2 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start' },
  programHead: { gap: space.xs },
  badges: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  selectAllBtn: { alignSelf: 'flex-start' },
  showMore: { alignSelf: 'center', paddingVertical: space.sm },
  programRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
  },
  courseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: 1.5,
  },
  courseInfo: { flex: 1, gap: 4 },
  courseTop: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  check: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
});
