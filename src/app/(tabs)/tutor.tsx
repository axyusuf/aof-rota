import { router } from 'expo-router';
import { ChevronDown, ChevronUp, Eraser, Send, Sparkles, TriangleAlert } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatBubble, TypingBubble } from '@/components/tutor/ChatBubble';
import { Badge, Button, Card, Chip, ConfirmDialog, IconButton, PressableScale, Text } from '@/components/ui';
import { defaultTimeLimitSec } from '@/lib/examScoring';
import { aiProvider } from '@/services/ai';
import { askTutor } from '@/services/ai/tutorSession';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { layout, radius, space, typeScale } from '@/theme/tokens';
import type { ChatMessage } from '@/types/models';

const SUGGESTIONS = ['explain', 'quiz', 'weakTest', 'summary', 'plan'] as const;

export default function TutorScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const chat = useAppStore((s) => s.chat);
  const courses = useAppStore((s) => s.courses);
  const context = useAppStore((s) => s.tutorContext);
  const pending = useAppStore((s) => s.tutorPending);
  const failedText = useAppStore((s) => s.tutorFailedText);
  const clearChat = useAppStore((s) => s.clearChat);
  const setTutorContext = useAppStore((s) => s.setTutorContext);
  const startExam = useAppStore((s) => s.startExam);
  const [input, setInput] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);

  const course = courses.find((c) => c.id === context.courseId) ?? null;
  const unit = course?.units.find((u) => u.id === context.unitId) ?? null;
  const contextLabel = unit ? `${course?.code} · ${unit.order}. ${unit.title}` : course ? course.name : t('tutor.contextNone');

  const send = (text: string) => {
    if (!text.trim() || pending) return;
    setInput('');
    void askTutor(text);
  };

  const startQuiz = (m: ChatMessage) => {
    if (!m.quiz?.length) return;
    startExam({
      title: unit?.title ?? course?.name ?? t('tutor.title'),
      mode: 'ai',
      courseId: course?.id ?? m.quiz[0].courseId,
      unitId: unit?.id ?? null,
      questions: m.quiz,
      timeLimitSec: defaultTimeLimitSec(m.quiz.length),
    });
    router.push('/exam/run');
  };

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.inner}>
          <View style={styles.titleRow}>
            <View style={styles.flex}>
              <View style={styles.titleLine}>
                <Text variant="title">{t('tutor.title')}</Text>
                {aiProvider.kind === 'mock' ? <Badge label={t('tutor.mockBadge')} tone="warning" /> : null}
              </View>
              <Text variant="caption" color="textSecondary">
                {t('tutor.subtitle')}
              </Text>
            </View>
            {chat.length ? <IconButton icon={Eraser} label={t('tutor.clear')} onPress={() => setConfirmClear(true)} /> : null}
          </View>

          <PressableScale
            onPress={() => setPickerOpen(!pickerOpen)}
            accessibilityRole="button"
            accessibilityState={{ expanded: pickerOpen }}
            accessibilityLabel={`${t('tutor.contextLabel')}: ${contextLabel}`}
            pressedScale={0.99}
            style={[styles.contextBar, { backgroundColor: colors.card, borderColor: colors.border }]}
            testID="tutor-context"
          >
            <Text variant="micro" color="textTertiary" upper>
              {t('tutor.contextLabel')}
            </Text>
            <Text variant="caption" numberOfLines={1} style={styles.flex}>
              {contextLabel}
            </Text>
            {pickerOpen ? <ChevronUp size={16} color={colors.textSecondary} /> : <ChevronDown size={16} color={colors.textSecondary} />}
          </PressableScale>

          {pickerOpen ? (
            <View style={styles.picker}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                <Chip label={t('tutor.contextNone')} selected={!course} onPress={() => setTutorContext({ courseId: null, unitId: null })} />
                {courses.map((c) => (
                  <Chip key={c.id} label={c.code} selected={course?.id === c.id} onPress={() => setTutorContext({ courseId: c.id, unitId: null })} />
                ))}
              </ScrollView>
              {course ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                  <Chip label={t('exam.allUnits')} selected={!unit} onPress={() => setTutorContext({ courseId: course.id, unitId: null })} />
                  {course.units.map((u) => (
                    <Chip
                      key={u.id}
                      label={`${u.order}. ${u.title}`}
                      selected={unit?.id === u.id}
                      onPress={() => {
                        setTutorContext({ courseId: course.id, unitId: u.id });
                        setPickerOpen(false);
                      }}
                    />
                  ))}
                </ScrollView>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={styles.messages}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        <View style={[styles.inner, styles.messageList]}>
          {chat.length === 0 ? (
            <View style={styles.empty}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.primaryMuted }]}>
                <Sparkles size={26} color={colors.primary} />
              </View>
              <Text variant="title" align="center">
                {t('tutor.emptyTitle')}
              </Text>
              <Text variant="body" color="textSecondary" align="center">
                {t('tutor.emptyBody')}
              </Text>
              {aiProvider.kind === 'mock' ? (
                <Text variant="caption" color="textTertiary" align="center">
                  {t('tutor.mockNote')}
                </Text>
              ) : null}
            </View>
          ) : (
            chat.map((m) => <ChatBubble key={m.id} message={m} onStartQuiz={startQuiz} />)
          )}
          {pending ? <TypingBubble /> : null}
          {failedText ? (
            <Card style={[styles.error, { borderColor: colors.danger }]}>
              <TriangleAlert size={18} color={colors.danger} />
              <Text variant="caption" style={styles.flex}>
                {t('tutor.error')}
              </Text>
              <Button label={t('common.retry')} size="sm" variant="secondary" onPress={() => void askTutor(failedText, { retry: true })} />
            </Card>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.composer, { borderTopColor: colors.border, backgroundColor: colors.background }]}>
        <View style={styles.inner}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
            {SUGGESTIONS.map((key) => (
              <Chip key={key} label={t(`tutor.suggestions.${key}`)} onPress={() => send(t(`tutor.suggestions.${key}`))} />
            ))}
          </ScrollView>
          <View style={[styles.inputRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder={t('tutor.placeholder')}
              placeholderTextColor={colors.textTertiary}
              accessibilityLabel={t('tutor.placeholder')}
              multiline
              maxLength={1000}
              style={[styles.input, typeScale.body, { color: colors.text }]}
              onSubmitEditing={() => send(input)}
              blurOnSubmit={false}
              testID="tutor-input"
            />
            <IconButton
              icon={Send}
              label={t('tutor.send')}
              variant="tinted"
              disabled={!input.trim() || pending}
              onPress={() => send(input)}
            />
          </View>
        </View>
      </View>

      <ConfirmDialog
        visible={confirmClear}
        title={t('tutor.clearTitle')}
        confirmLabel={t('tutor.clear')}
        destructive
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearChat();
          setConfirmClear(false);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  inner: { width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center' },
  header: { paddingHorizontal: layout.screenPadding, paddingBottom: space.md, gap: space.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.sm },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  contextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: space.md,
    paddingHorizontal: space.md,
    minHeight: 40,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  picker: { gap: space.sm, marginTop: space.sm },
  chips: { gap: space.sm, paddingRight: space.lg },
  messages: { paddingHorizontal: layout.screenPadding, paddingVertical: space.lg },
  messageList: { gap: space.lg },
  empty: { alignItems: 'center', gap: space.md, paddingTop: space.xxxl, paddingHorizontal: space.lg },
  emptyIcon: { width: 60, height: 60, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  error: { flexDirection: 'row', alignItems: 'center', gap: space.sm, borderWidth: 1 },
  composer: { paddingHorizontal: layout.screenPadding, paddingTop: space.sm, paddingBottom: space.sm, borderTopWidth: StyleSheet.hairlineWidth },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: space.sm,
    paddingLeft: space.lg,
    paddingRight: space.xs,
    paddingVertical: space.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  input: { flex: 1, maxHeight: 120, paddingVertical: space.sm },
});
