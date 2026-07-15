import React from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card } from '@/components/ui';
import { DOSHA_QUIZ, calculateDosha, DOSHA_RECOMMENDATIONS, type DoshaResult } from '@/data/doshaQuiz';

export default function DoshaAssessmentScreen() {
  const router = useRouter();
  const [currentQ, setCurrentQ] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<number, 'Vata' | 'Pitta' | 'Kapha'>>({});
  const [result, setResult] = React.useState<DoshaResult | null>(null);

  const question = DOSHA_QUIZ[currentQ];
  const progress = (currentQ + 1) / DOSHA_QUIZ.length;
  const isLast = currentQ === DOSHA_QUIZ.length - 1;

  const selectAnswer = (dosha: 'Vata' | 'Pitta' | 'Kapha') => {
    const newAnswers = { ...answers, [question.id]: dosha };
    setAnswers(newAnswers);
    if (isLast) {
      setResult(calculateDosha(newAnswers));
    } else {
      setTimeout(() => setCurrentQ(currentQ + 1), 200);
    }
  };

  const restart = () => {
    setAnswers({});
    setCurrentQ(0);
    setResult(null);
  };

  if (result) {
    const recs = DOSHA_RECOMMENDATIONS[result.primary];
    const doshaColor = result.primary === 'Vata' ? Colors.primary[600] : result.primary === 'Pitta' ? Colors.wood[600] : Colors.teal[600];
    return (
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: Spacing.xxxl * 2 }} showsVerticalScrollIndicator={false}>
        <View style={styles.resultHeader}>
          <View style={styles.resultLogo}>
            <Ionicons name="checkmark-circle" size={48} color={Colors.white} />
          </View>
          <Text style={styles.resultTitle}>Assessment Complete</Text>
          <Text style={styles.resultSub}>Your Prakriti (constitution) result</Text>
        </View>

        <Card style={styles.resultCard}>
          <View style={styles.doshaBars}>
            {(['Vata', 'Pitta', 'Kapha'] as const).map((d) => {
              const count = d === 'Vata' ? result.vata : d === 'Pitta' ? result.pitta : result.kapha;
              const pct = (count / DOSHA_QUIZ.length) * 100;
              const color = d === 'Vata' ? Colors.primary[500] : d === 'Pitta' ? Colors.wood[500] : Colors.teal[500];
              return (
                <View key={d} style={styles.doshaBar}>
                  <Text style={styles.doshaBarLabel}>{d}</Text>
                  <View style={styles.doshaBarTrack}>
                    <View style={[styles.doshaBarFill, { width: `${pct}%`, backgroundColor: color }]} />
                  </View>
                  <Text style={styles.doshaBarCount}>{count}/{DOSHA_QUIZ.length}</Text>
                </View>
              );
            })}
          </View>
          <View style={styles.resultType}>
            <Text style={styles.resultTypeLabel}>Primary Dosha</Text>
            <Text style={[styles.resultTypeValue, { color: doshaColor }]}>{result.primary}</Text>
            <Text style={styles.resultTypeSub}>Secondary: {result.secondary}</Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Recommended Diet</Text>
        <Card>
          {recs.diet.map((item, i) => (
            <View key={i} style={styles.recRow}>
              <Ionicons name="nutrition" size={16} color={Colors.primary[500]} />
              <Text style={styles.recText}>{item}</Text>
            </View>
          ))}
        </Card>

        <Text style={styles.sectionTitle}>Lifestyle Recommendations</Text>
        <Card>
          {recs.lifestyle.map((item, i) => (
            <View key={i} style={styles.recRow}>
              <Ionicons name="sunny" size={16} color={Colors.teal[500]} />
              <Text style={styles.recText}>{item}</Text>
            </View>
          ))}
        </Card>

        <Text style={styles.sectionTitle}>Avoid</Text>
        <Card>
          {recs.avoid.map((item, i) => (
            <View key={i} style={styles.recRow}>
              <Ionicons name="close-circle" size={16} color={Colors.error} />
              <Text style={styles.recText}>{item}</Text>
            </View>
          ))}
        </Card>

        <View style={styles.resultActions}>
          <Pressable style={styles.restartButton} onPress={restart}>
            <Ionicons name="refresh" size={18} color={Colors.primary[600]} />
            <Text style={styles.restartText}>Retake Quiz</Text>
          </Pressable>
          <Pressable style={styles.doneButton} onPress={() => router.back()}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.quizHeader}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.quizTitle}>Dosha Assessment</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.quizContent}>
        <Text style={styles.questionNum}>Question {currentQ + 1} of {DOSHA_QUIZ.length}</Text>
        <Text style={styles.questionText}>{question.question}</Text>
        <View style={styles.optionsContainer}>
          {question.options.map((opt, i) => {
            const isSelected = answers[question.id] === opt.dosha;
            const color = opt.dosha === 'Vata' ? Colors.primary[600] : opt.dosha === 'Pitta' ? Colors.wood[600] : Colors.teal[600];
            return (
              <Pressable
                key={i}
                style={({ pressed }) => [styles.optionCard, isSelected && { borderColor: color, backgroundColor: color + '10' }, pressed && { opacity: 0.8 }]}
                onPress={() => selectAnswer(opt.dosha)}
              >
                <View style={[styles.optionDot, { borderColor: color }, isSelected && { backgroundColor: color }]}>
                  {isSelected && <Ionicons name="checkmark" size={14} color={Colors.white} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optionLabel}>{opt.label}</Text>
                  <Text style={[styles.optionDosha, { color }]}>{opt.dosha}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      {currentQ > 0 && (
        <Pressable style={styles.prevButton} onPress={() => setCurrentQ(currentQ - 1)}>
          <Ionicons name="arrow-back" size={16} color={Colors.primary[600]} />
          <Text style={styles.prevText}>Previous Question</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingTop: Spacing.xxl, paddingHorizontal: Spacing.lg },
  quizHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.lg },
  backButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  quizTitle: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  progressBar: { height: 6, backgroundColor: Colors.border, borderRadius: 3, marginBottom: Spacing.xl, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.primary[500], borderRadius: 3 },
  quizContent: { flex: 1 },
  questionNum: { fontSize: FontSizes.sm, color: Colors.textLight, fontWeight: '600', marginBottom: Spacing.sm, fontFamily: 'Inter-SemiBold' },
  questionText: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.xl, lineHeight: 28, fontFamily: 'Inter-Bold' },
  optionsContainer: { gap: Spacing.md },
  optionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.lg, borderWidth: 2, borderColor: Colors.border, gap: Spacing.md },
  optionDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  optionLabel: { fontSize: FontSizes.md, color: Colors.text, marginBottom: 2, fontFamily: 'Inter-Regular' },
  optionDosha: { fontSize: FontSizes.xs, fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  prevButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs, paddingVertical: Spacing.md, marginBottom: Spacing.lg },
  prevText: { fontSize: FontSizes.sm, color: Colors.primary[600], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  resultHeader: { alignItems: 'center', paddingVertical: Spacing.xl, marginBottom: Spacing.lg },
  resultLogo: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary[600], alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  resultTitle: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  resultSub: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 4, fontFamily: 'Inter-Regular' },
  resultCard: { marginBottom: Spacing.lg },
  doshaBars: { marginBottom: Spacing.lg },
  doshaBar: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: Spacing.sm },
  doshaBarLabel: { width: 50, fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text, fontFamily: 'Inter-SemiBold' },
  doshaBarTrack: { flex: 1, height: 12, backgroundColor: Colors.background, borderRadius: 6, overflow: 'hidden' },
  doshaBarFill: { height: '100%', borderRadius: 6 },
  doshaBarCount: { width: 40, fontSize: FontSizes.xs, color: Colors.textSecondary, textAlign: 'right', fontFamily: 'Inter-Regular' },
  resultType: { alignItems: 'center', paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
  resultTypeLabel: { fontSize: FontSizes.xs, color: Colors.textLight, textTransform: 'uppercase', letterSpacing: 1, fontFamily: 'Inter-Regular' },
  resultTypeValue: { fontSize: FontSizes.huge, fontWeight: '700', marginTop: 4, fontFamily: 'Inter-Bold' },
  resultTypeSub: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 4, fontFamily: 'Inter-Regular' },
  sectionTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm, marginTop: Spacing.lg, fontFamily: 'Inter-Bold' },
  recRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, marginBottom: Spacing.sm },
  recText: { flex: 1, fontSize: FontSizes.sm, color: Colors.text, lineHeight: 22, fontFamily: 'Inter-Regular' },
  resultActions: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xl },
  restartButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.primary[600] },
  restartText: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.primary[600], fontFamily: 'Inter-SemiBold' },
  doneButton: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.primary[600], alignItems: 'center' },
  doneText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.white, fontFamily: 'Inter-Bold' },
});
