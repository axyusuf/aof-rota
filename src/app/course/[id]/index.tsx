import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import {
  CircleCheck,
  Circle,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Link as LinkIcon,
  NotebookPen,
  Plus,
  Sparkles,
  Trash2,
  TriangleAlert,
  Video,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { RouteStation } from '@/components/route/RouteLine';
import {
  Button,
  Card,
  ConfirmDialog,
  DemoBadge,
  EmptyState,
  IconButton,
  PressableScale,
  ProgressRing,
  Screen,
  ScreenHeader,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { useCourse } from '@/hooks/useStudyStats';
import { formatDateShort, toDateKey } from '@/lib/date';
import { shuffle } from '@/lib/examScoring';
import { courseProgress } from '@/lib/stats';
import { fetchQuestions, questionCount } from '@/services/content';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space } from '@/theme/tokens';
import type { MaterialKind } from '@/types/models';

type Tab = 'units' | 'notes' | 'materials';
const KIND_ICON: Record<MaterialKind, LucideIcon> = { link: LinkIcon, pdf: FileText, video: Video };

export default function CourseDetailScreen() {
  const { t } = useTranslation();
  const { colors, accent } = useTheme();
  const { id, tab: initialTab } = useLocalSearchParams<{ id: string; tab?: Tab }>();
  const course = useCourse(id);
  const completed = useAppStore((s) => s.completedUnits);
  const allNotes = useAppStore((s) => s.notes);
  const allMaterials = useAppStore((s) => s.materials);
  const wrongQuestions = useAppStore((s) => s.wrongQuestions);
  const startExam = useAppStore((s) => s.startExam);
  const setUnitDone = useAppStore((s) => s.setUnitDone);
  const deleteNote = useAppStore((s) => s.deleteNote);
  const deleteMaterial = useAppStore((s) => s.deleteMaterial);
  const [tab, setTab] = useState<Tab>(initialTab ?? 'units');
  const [confirm, setConfirm] = useState<{ kind: 'note' | 'material'; id: string } | null>(null);

  if (!course) {
    return (
      <Screen header={<ScreenHeader />}>
        <EmptyState icon={NotebookPen} title={t('course.notFound')} actionLabel={t('errors.goHome')} onAction={() => router.replace('/')} />
      </Screen>
    );
  }

  const color = accent(course.accent);
  const pct = courseProgress(course, completed);
  const units = [...course.units].sort((a, b) => a.order - b.order);
  const firstOpen = units.find((u) => !completed[u.id])?.id;
  const notes = allNotes.filter((n) => n.courseId === course.id);
  const materials = allMaterials.filter((m) => m.courseId === course.id);
  const qCount = questionCount({ courseId: course.id });
  const courseWrongList = Object.values(wrongQuestions).filter((w) => w.question.courseId === course.id);

  const startCourseRescue = async () => {
    if (!courseWrongList.length) return;
    const sorted = [...courseWrongList].sort((a, b) => b.wrongCount - a.wrongCount);
    const weakUnitIds = new Set(sorted.map((w) => w.question.unitId));
    const bankPool = await fetchQuestions({ courseId: course.id });
    const relatedFromBank = bankPool.filter((q) => weakUnitIds.has(q.unitId));
    const merged = Array.from(
      new Map([...sorted.map((w) => w.question), ...relatedFromBank].map((q) => [q.id, q])).values(),
    );
    const questions = shuffle(merged).slice(0, 5);
    if (!questions.length) return;
    startExam({
      title: `${course.code} · Hata Avcısı`,
      mode: 'mistakes',
      courseId: course.id,
      unitId: sorted[0]?.question.unitId ?? null,
      questions,
      timeLimitSec: 0,
    });
    router.push('/exam/run');
  };

  return (
    <Screen header={<ScreenHeader title={course.code} />}>
      <View style={styles.hero}>
        <View style={styles.flex}>
          {course.isDemo ? <DemoBadge long /> : null}
          <Text variant="title" style={styles.title}>
            {course.name}
          </Text>
          <Text variant="caption" color="textSecondary">
            {t('courses.units', { count: units.length })} · {t('courses.progress', { value: pct })}
          </Text>
        </View>
        <ProgressRing value={pct} size={72} stroke={7} color={color}>
          <Text variant="subheading" tabular>
            %{pct}
          </Text>
        </ProgressRing>
      </View>

      <Card
        onPress={qCount ? () => router.push(`/exam/setup?courseId=${course.id}`) : undefined}
        style={styles.examCard}
        accessibilityLabel={t('course.courseExam')}
      >
        <View style={[styles.examIcon, { backgroundColor: color + '22' }]}>
          <ClipboardCheck size={20} color={color} />
        </View>
        <View style={styles.flex}>
          <Text variant="bodyStrong">{t('course.courseExam')}</Text>
          <Text variant="caption" color="textSecondary">
            {qCount ? t('course.courseExamBody', { count: qCount }) : t('course.noQuestions')}
          </Text>
        </View>
      </Card>

      {courseWrongList.length > 0 ? (
        <Card style={[styles.rescueCard, { borderColor: `${colors.warning}66`, borderWidth: 1 }]}>
          <View style={styles.examCard}>
            <View style={[styles.examIcon, { backgroundColor: colors.warningMuted }]}>
              <TriangleAlert size={20} color={colors.warning} />
            </View>
            <View style={styles.flex}>
              <Text variant="micro" color="warning" upper>
                Hata Avcısı · {courseWrongList.length} kayıtlı hata
              </Text>
              <Text variant="bodyStrong">Zayıf Olduğun Konulardan 5 Soruluk Kurtarma Testi</Text>
            </View>
          </View>
          <Button
            label="Kurtarma Testini Başlat"
            icon={Sparkles}
            onPress={() => void startCourseRescue()}
            fullWidth
          />
        </Card>
      ) : null}

      <SegmentedControl<Tab>
        value={tab}
        onChange={setTab}
        options={[
          { value: 'units', label: t('course.unitsTab') },
          { value: 'notes', label: `${t('course.notesTab')} (${notes.length})` },
          { value: 'materials', label: `${t('course.materialsTab')} (${materials.length})` },
        ]}
      />

      {tab === 'units' ? (
        <Animated.View entering={FadeIn.duration(250)}>
          {units.map((u, i) => {
            const done = Boolean(completed[u.id]);
            return (
              <RouteStation key={u.id} state={done ? 'done' : u.id === firstOpen ? 'current' : 'todo'} first={i === 0} last={i === units.length - 1}>
                <View style={[styles.unitRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <PressableScale
                    style={styles.unitBody}
                    onPress={() => router.push(`/course/${course.id}/unit/${u.id}`)}
                    accessibilityRole="button"
                    accessibilityLabel={`${t('course.unitLabel', { order: u.order })}: ${u.title}`}
                    pressedScale={0.985}
                  >
                    <Text variant="micro" color="textTertiary" upper>
                      {t('course.unitLabel', { order: u.order })}
                    </Text>
                    <Text variant="bodyStrong" numberOfLines={2}>
                      {u.title}
                    </Text>
                    {questionCount({ unitId: u.id }) ? (
                      <Text variant="caption" color="textSecondary">
                        {t('course.unitTestBody', { count: questionCount({ unitId: u.id }) })}
                      </Text>
                    ) : null}
                  </PressableScale>
                  <IconButton
                    icon={done ? CircleCheck : Circle}
                    label={done ? t('course.markUndone') : t('course.markDone')}
                    color={done ? colors.secondary : colors.textTertiary}
                    onPress={() => setUnitDone(u.id, !done)}
                  />
                </View>
              </RouteStation>
            );
          })}
        </Animated.View>
      ) : null}

      {tab === 'notes' ? (
        <Animated.View entering={FadeIn.duration(250)} style={styles.list}>
          <Button label={t('course.noteAdd')} icon={Plus} variant="secondary" fullWidth onPress={() => router.push(`/course/${course.id}/note`)} />
          {notes.length === 0 ? (
            <EmptyState icon={NotebookPen} title={t('course.notesEmptyTitle')} body={t('course.notesEmptyBody')} compact />
          ) : (
            notes.map((n) => {
              const unit = units.find((u) => u.id === n.unitId);
              return (
                <Card key={n.id} padded={false} style={styles.splitRow}>
                  <PressableScale
                    style={styles.noteBody}
                    onPress={() => router.push(`/course/${course.id}/note?noteId=${n.id}`)}
                    accessibilityRole="button"
                    accessibilityLabel={`${t('course.noteEdit')}: ${n.title}`}
                    pressedScale={0.99}
                  >
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {n.title}
                    </Text>
                    <Text variant="caption" color="textSecondary" numberOfLines={3}>
                      {n.body}
                    </Text>
                    <Text variant="micro" color="textTertiary" style={styles.noteMeta}>
                      {unit ? `${unit.title} · ` : ''}
                      {formatDateShort(toDateKey(new Date(n.updatedAt)))}
                    </Text>
                  </PressableScale>
                  <IconButton icon={Trash2} label={`${t('common.delete')}: ${n.title}`} size={16} color={colors.textTertiary} onPress={() => setConfirm({ kind: 'note', id: n.id })} />
                </Card>
              );
            })
          )}
        </Animated.View>
      ) : null}

      {tab === 'materials' ? (
        <Animated.View entering={FadeIn.duration(250)} style={styles.list}>
          <Button label={t('course.materialAdd')} icon={Plus} variant="secondary" fullWidth onPress={() => router.push(`/course/${course.id}/material`)} />
          {materials.length === 0 ? (
            <EmptyState icon={LinkIcon} title={t('course.materialsEmptyTitle')} body={t('course.materialsEmptyBody')} compact />
          ) : (
            materials.map((m) => {
              const Icon = KIND_ICON[m.kind];
              return (
                <Card key={m.id} padded={false} style={styles.splitRow}>
                  <PressableScale
                    style={styles.materialBody}
                    onPress={() => void WebBrowser.openBrowserAsync(m.url)}
                    accessibilityRole="link"
                    accessibilityLabel={m.title}
                    pressedScale={0.99}
                  >
                    <View style={[styles.examIcon, { backgroundColor: colors.primaryMuted }]}>
                      <Icon size={18} color={colors.primary} />
                    </View>
                    <View style={styles.flex}>
                      <Text variant="bodyStrong" numberOfLines={1}>
                        {m.title}
                      </Text>
                      <View style={styles.materialMeta}>
                        <Text variant="caption" color="textSecondary">
                          {t(`course.materialKinds.${m.kind}`)}
                        </Text>
                        {m.isDemo ? <DemoBadge /> : null}
                      </View>
                    </View>
                    <ExternalLink size={16} color={colors.textTertiary} />
                  </PressableScale>
                  <IconButton icon={Trash2} label={`${t('common.delete')}: ${m.title}`} size={16} color={colors.textTertiary} onPress={() => setConfirm({ kind: 'material', id: m.id })} />
                </Card>
              );
            })
          )}
        </Animated.View>
      ) : null}

      <ConfirmDialog
        visible={confirm !== null}
        title={confirm?.kind === 'material' ? t('course.materialDeleteTitle') : t('course.noteDeleteTitle')}
        confirmLabel={t('common.delete')}
        destructive
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm?.kind === 'note') deleteNote(confirm.id);
          if (confirm?.kind === 'material') deleteMaterial(confirm.id);
          setConfirm(null);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  title: { marginTop: space.sm },
  examCard: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  rescueCard: { gap: space.md },
  examIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  unitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingRight: space.xs,
  },
  unitBody: { flex: 1, padding: space.md, gap: 2 },
  list: { gap: space.md },
  splitRow: { flexDirection: 'row', alignItems: 'center', paddingRight: space.xs },
  noteBody: { flex: 1, padding: space.lg, gap: space.xs },
  noteMeta: { marginTop: space.xs },
  materialBody: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg },
  materialMeta: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
