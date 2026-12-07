import { router, useLocalSearchParams } from 'expo-router';
import { CheckCircle2, ClipboardCheck, RotateCcw, Send, Sparkles } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  EmptyState,
  PressableScale,
  ProgressRing,
  Screen,
  ScreenHeader,
  StreakPill,
  Text,
  TextField,
} from '@/components/ui';
import { SAK201U_CASES, type BankCaseScenario } from '@/data/bank/sak201u';
import { useAppStore } from '@/store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, space, type ColorName } from '@/theme/tokens';

interface EvaluationResult {
  scorePct: number;
  summary: string;
  strengths: string;
  risks: string;
  recommendation: string;
}

export default function CaseSimulationScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ courseId?: string; unitId?: string }>();
  const courses = useAppStore((s) => s.courses);
  const logFocusSession = useAppStore((s) => s.logFocusSession);

  const course = courses.find((c) => c.id === params.courseId) ?? courses[0] ?? null;
  const unit = course?.units.find((u) => u.id === params.unitId) ?? null;

  const matchingCases = useMemo<BankCaseScenario[]>(() => {
    if (!course) return [];
    const byUnit = unit ? SAK201U_CASES.filter((c) => c.courseId === course.id && c.unitId === unit.id) : [];
    if (byUnit.length > 0) return byUnit;
    const byCourse = SAK201U_CASES.filter((c) => c.courseId === course.id);
    if (byCourse.length > 0) return byCourse;
    return [
      {
        id: `local-${course.id}-${unit?.id ?? 'all'}`,
        courseId: course.id,
        unitId: unit?.id ?? '',
        title: `${unit?.title ?? course.name} Saha Krizi`,
        scenario: `${course.name} kapsamında bir kurumda ${unit?.title ?? 'temel süreçler'} ile ilgili beklenmedik bir operasyonel tıkanıklık yaşandı. Ekip içi iletişim aksıyor, paydaşlar acil çözüm bekliyor ve mevcut kaynaklar sınırlı.`,
        question: 'Bu kriz anında öncelikli yönetim kararın ne olur?',
        options: [
          {
            text: 'Kök neden analizi yapıp paydaşlarla acil koordinasyon toplantısı düzenlemek ve geçici görev dağılımı çıkarmak',
            scorePct: 92,
            summary: 'Koordinasyon ve kök neden analizini birleştiren dengeli bir yönetim kararı.',
            strengths: 'Birimler arası iletişimi hızlıca toparlar ve sürdürülebilir çözüm üretir.',
            risks: 'Geçici görev dağılımı yazılı hale getirilmezse rol karmaşası yaşanabilir.',
            recommendation: `${unit?.title ?? course.name} çerçevesinde ölçülebilir hedefler ekleyerek süreci takip et.`,
          },
          {
            text: 'Mevcut prosedürleri askıya alıp tüm kararları tek merkezden hızlıca uygulamak',
            scorePct: 62,
            summary: 'Hız kazandırsa da ekip içi sahiplenmeyi ve kurumsal prosedür uyumunu zayıflatabilir.',
            strengths: 'Kısa vadede karar süresini kısaltır.',
            risks: 'Uzman görüşü dışarıda kaldığı için uygulama hataları doğabilir.',
            recommendation: 'Acil kararlarda dahi ilgili birim sorumlularından hızlı geri bildirim al.',
          },
          {
            text: 'Süreci gözlemleyip haftalık olağan değerlendirme toplantısına kadar beklemek',
            scorePct: 38,
            summary: 'Kriz anında gecikme maliyeti yüksektir ve paydaş memnuniyetsizliğini büyütür.',
            strengths: 'Acele karar riskini azaltır.',
            risks: 'Sorun büyüyerek hizmet kesintisine dönüşebilir.',
            recommendation: 'Operasyonel krizlerde ilk 2 saat içinde müdahale planı oluşturulmalıdır.',
          },
        ],
      },
    ];
  }, [course, unit]);

  const [caseIndex, setCaseIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [customDecision, setCustomDecision] = useState('');
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  const simulation = matchingCases[caseIndex % matchingCases.length];

  const submitDecision = () => {
    if (!course || !simulation) return;
    const custom = customDecision.trim();
    if (custom) {
      setEvaluation({
        scorePct: 84,
        summary: 'Kendi çözüm yaklaşımın vakanın temel yönetim gereksinimleriyle uyumlu bir çerçeve sunuyor.',
        strengths: 'Özgün bir aksiyon planı kurgulayarak süreç sorumluluğunu üstlenmen güçlü bir adım.',
        risks: 'Uygulama sırasında birim içi iletişim ve zaman planı netleştirilmezse gecikme yaşanabilir.',
        recommendation: `${unit?.title ?? course.name} ilkeleri doğrultusunda kararını ölçülebilir göstergelerle destekle.`,
      });
      logFocusSession({ courseId: course.id, minutes: 3 });
      return;
    }
    if (selectedIdx === null) return;
    const chosen = simulation.options[selectedIdx];
    if (!chosen) return;
    setEvaluation({
      scorePct: chosen.scorePct,
      summary: chosen.summary,
      strengths: chosen.strengths,
      risks: chosen.risks,
      recommendation: chosen.recommendation,
    });
    logFocusSession({ courseId: course.id, minutes: 3 });
  };

  const nextScenario = () => {
    setCaseIndex((i) => i + 1);
    setSelectedIdx(null);
    setCustomDecision('');
    setEvaluation(null);
  };

  if (!course || !simulation) {
    return (
      <Screen header={<ScreenHeader title="Vaka Analizi" />}>
        <EmptyState
          icon={ClipboardCheck}
          title={t('course.notFound')}
          actionLabel={t('errors.goHome')}
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  const tone: ColorName =
    !evaluation ? 'primary' : evaluation.scorePct >= 75 ? 'success' : evaluation.scorePct >= 50 ? 'warning' : 'danger';

  return (
    <Screen
      keyboard
      header={
        <ScreenHeader
          title="Vaka Analizi"
          subtitle={unit ? `${course.code} · ${unit.title}` : course.name}
          right={<StreakPill />}
        />
      }
    >
      <Card tone="elevated" style={styles.card}>
        <View style={styles.row}>
          <Badge label="SAHA KRİZİ" tone="primary" />
          <Text variant="micro" color="textSecondary" style={styles.flex} numberOfLines={1}>
            {course.name}
          </Text>
        </View>
        <Text variant="heading">{simulation.title}</Text>
        <Text variant="body" color="textSecondary">
          {simulation.scenario}
        </Text>
      </Card>

      {!evaluation ? (
        <View style={styles.section}>
          <Text variant="bodyStrong">{simulation.question}</Text>
          {simulation.options.map((opt, idx) => {
            const active = selectedIdx === idx && !customDecision.trim();
            return (
              <PressableScale
                key={idx}
                onPress={() => {
                  setSelectedIdx(idx);
                  setCustomDecision('');
                }}
                style={[
                  styles.option,
                  {
                    backgroundColor: active ? colors.primaryMuted : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                    borderWidth: active ? 1.5 : 1,
                  },
                ]}
              >
                <Text variant="body" style={styles.flex}>
                  {opt.text}
                </Text>
                {active ? <CheckCircle2 size={18} color={colors.primary} /> : null}
              </PressableScale>
            );
          })}

          <TextField
            label="Veya kendi kararını yaz"
            placeholder="Bu durumda nasıl bir adım atardın?"
            value={customDecision}
            onChangeText={setCustomDecision}
            multiline
          />

          <Button
            label="Kararı Gönder ve Analiz Et"
            icon={Send}
            disabled={selectedIdx === null && !customDecision.trim()}
            onPress={submitDecision}
            fullWidth
          />
        </View>
      ) : (
        <View style={styles.section}>
          <Card tone="primary" style={styles.evalHero}>
            <ProgressRing value={evaluation.scorePct} size={84} stroke={8} color={colors[tone]}>
              <Text variant="subheading" tabular>
                %{evaluation.scorePct}
              </Text>
            </ProgressRing>
            <View style={styles.flex}>
              <Text variant="heading">Karar Analizi</Text>
              <Text variant="caption" color="textSecondary">
                {evaluation.summary}
              </Text>
            </View>
          </Card>

          <Card style={styles.card}>
            <Text variant="micro" color="success" upper>
              Güçlü Yönler
            </Text>
            <Text variant="body">{evaluation.strengths}</Text>
          </Card>

          <Card style={styles.card}>
            <Text variant="micro" color="warning" upper>
              Olası Riskler
            </Text>
            <Text variant="body">{evaluation.risks}</Text>
          </Card>

          <Card style={styles.card}>
            <View style={styles.row}>
              <Sparkles size={16} color={colors.primary} />
              <Text variant="micro" color="primary" upper>
                Öneri
              </Text>
            </View>
            <Text variant="body">{evaluation.recommendation}</Text>
          </Card>

          <Button
            label="Sonraki Vaka Senaryosu"
            icon={RotateCcw}
            variant="secondary"
            onPress={nextScenario}
            fullWidth
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  section: { gap: space.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
  },
  evalHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
});
