import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAck } from '../components/AckDialog';
import { DifficultyBadge, StatusBadge, TopicBadge } from '../components/StatusBadge';
import { useProblems } from '../context/ProblemContext';
import { generateSimilarProblems, solveMathProblem } from '../services/solverService';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';
import { answersMatch, formatSolutionDisplay, getProblemStatus } from '../utils/mathUtils';

export default function SolutionScreen({ route }) {
  const { showAck } = useAck();
  const { problemId, problem: routeProblem } = route.params || {};
  const { problems, updateProblem, updateProblemStatus, recordPracticeAttempt } = useProblems();

  const problem = useMemo(
    () => problems.find((p) => p.id === problemId) || routeProblem,
    [problems, problemId, routeProblem]
  );

  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [answerRevealed, setAnswerRevealed] = useState(
    () => getProblemStatus(problem) === 'solved'
  );
  const [attemptInput, setAttemptInput] = useState(problem?.userAnswer || '');
  const [attemptFeedback, setAttemptFeedback] = useState(null);
  const [regenerating, setRegenerating] = useState(false);
  const [apiError, setApiError] = useState('');

  // Similar practice problems state
  const similarProblems = useMemo(() => generateSimilarProblems(problem, 3), [problem]);
  const [practiceInputs, setPracticeInputs] = useState({});
  const [practiceResults, setPracticeResults] = useState({});
  const [practiceExplanations, setPracticeExplanations] = useState({});

  if (!problem) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Problem not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const display = formatSolutionDisplay(problem, { hintsRevealed, answerRevealed });

  const handleCheckAnswer = () => {
    const trimmed = attemptInput.trim();
    if (!trimmed) return;
    const isCorrect = answersMatch(trimmed, problem.finalAnswer);
    updateProblemStatus(problem.id, isCorrect ? 'solved' : 'incorrect', trimmed);
    setAttemptFeedback({
      correct: isCorrect,
      message: isCorrect
        ? 'Awesome job! Your answer is correct.'
        : 'Not quite yet — try a hint or double-check your steps and try again!',
    });
    if (isCorrect) {
      setAnswerRevealed(true);
    }
    showAck(
      isCorrect ? 'Answer Correct' : 'Answer Checked',
      isCorrect
        ? 'Your answer is correct. Great work!'
        : 'Your answer was saved, but it is not correct yet. Try a hint or review the steps.'
    );
  };

  const handleRetrySolve = async () => {
    setRegenerating(true);
    setApiError('');
    try {
      const fresh = await solveMathProblem(problem.question);
      updateProblem({
        id: problem.id,
        solutionSteps: fresh.solutionSteps,
        finalAnswer: fresh.finalAnswer,
        hints: fresh.hints,
        topic: fresh.topic,
        difficulty: fresh.difficulty,
      });
      showAck('Solution Refreshed', 'A fresh solution was generated for this problem.');
    } catch (err) {
      const msg = err?.message || 'Unable to regenerate solution.';
      setApiError(msg);
      showAck('Refresh Failed', msg);
    } finally {
      setRegenerating(false);
    }
  };

  const handlePracticeSubmit = (item) => {
    const answer = (practiceInputs[item.id] || '').trim();
    if (!answer) return;
    const correct = answersMatch(answer, item.answer);
    setPracticeResults((prev) => ({ ...prev, [item.id]: correct }));
    setPracticeExplanations((prev) => ({ ...prev, [item.id]: true }));
    recordPracticeAttempt(problem.id, item.question, correct);
    showAck(
      correct ? 'Practice Correct' : 'Practice Checked',
      correct
        ? 'Correct! Your practice attempt was saved.'
        : `Saved. The correct answer is ${item.answer}.`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Problem Header Card */}
        <View style={styles.card}>
          <View style={styles.badgesRow}>
            <TopicBadge topic={problem.topic} />
            <DifficultyBadge difficulty={problem.difficulty} />
            <StatusBadge problem={problem} />
          </View>
          <Text style={styles.questionText}>{problem.question}</Text>
        </View>

        {apiError ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={colors.danger} />
            <Text style={styles.errorText}>{apiError}</Text>
          </View>
        ) : null}

        {/* Student Attempt Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Try It Yourself First</Text>
          <Text style={styles.encouragementText}>{display.encouragement}</Text>

          <AppTextInput
            value={attemptInput}
            onChangeText={(text) => {
              setAttemptInput(text);
              if (attemptFeedback) setAttemptFeedback(null);
            }}
            placeholder="Enter your answer (e.g. 4 or 3/4)"
            leftIcon="create-outline"
            autoCapitalize="none"
            style={styles.attemptInput}
          />

          <AppButton
            title="Check My Answer"
            icon="checkmark-circle-outline"
            onPress={handleCheckAnswer}
            disabled={!attemptInput.trim()}
          />

          {attemptFeedback ? (
            <View
              style={[
                styles.feedbackBanner,
                {
                  backgroundColor: attemptFeedback.correct
                    ? colors.successLight
                    : colors.dangerLight,
                },
              ]}
            >
              <Ionicons
                name={attemptFeedback.correct ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={attemptFeedback.correct ? colors.success : colors.danger}
              />
              <Text
                style={[
                  styles.feedbackText,
                  { color: attemptFeedback.correct ? colors.success : colors.danger },
                ]}
              >
                {attemptFeedback.message}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Hints Before Answers Card */}
        <View style={styles.card}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Hints ({display.visibleHints.length}/{display.totalHints})</Text>
            <Text style={styles.hintEmoji}>💡</Text>
          </View>

          {display.visibleHints.map((hint, idx) => (
            <View key={`hint-${idx}`} style={styles.hintBox}>
              <Text style={styles.hintLabel}>Hint {idx + 1}</Text>
              <Text style={styles.hintText}>{hint}</Text>
            </View>
          ))}

          <View style={styles.hintActions}>
            {display.hasMoreHints ? (
              <AppButton
                title={display.visibleHints.length === 0 ? 'Show Hint' : 'Next Hint'}
                icon="bulb-outline"
                variant="soft"
                onPress={() => {
                  setHintsRevealed((prev) => prev + 1);
                  showAck('Hint Revealed', 'A hint was shown for this problem.');
                }}
                style={styles.hintBtn}
              />
            ) : null}

            {display.canRevealAnswer ? (
              <AppButton
                title="Reveal Answer"
                icon="eye-outline"
                variant="outline"
                onPress={() => {
                  setAnswerRevealed(true);
                  showAck('Answer Revealed', 'The final answer and steps are now visible.');
                }}
                style={styles.hintBtn}
              />
            ) : null}
          </View>
        </View>

        {/* Step-by-Step Solution & Final Answer */}
        {display.showAnswer ? (
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Step-by-Step Solution</Text>
              {regenerating ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <TouchableOpacity onPress={handleRetrySolve}>
                  <Text style={styles.retryLink}>Refresh</Text>
                </TouchableOpacity>
              )}
            </View>

            {display.steps.map((step) => (
              <View key={`step-${step.number}`} style={styles.stepRow}>
                <View style={styles.stepNumberCircle}>
                  <Text style={styles.stepNumberText}>{step.number}</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  {step.formula ? (
                    <View style={styles.formulaBox}>
                      <Text style={styles.formulaText}>{step.formula}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.stepExplanation}>{step.explanation}</Text>
                </View>
              </View>
            ))}

            <View style={styles.finalAnswerCard}>
              <Text style={styles.finalAnswerLabel}>Final Answer</Text>
              <Text style={styles.finalAnswerValue}>{display.finalAnswer}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.lockedCard}>
            <Ionicons name="lock-closed-outline" size={24} color={colors.primary} />
            <Text style={styles.lockedText}>
              Full steps are hidden while you practice. Use a hint or tap “Reveal Answer” when
              ready.
            </Text>
          </View>
        )}

        {/* Similar Practice Problems */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Similar Practice Problems</Text>
          <Text style={styles.practiceSubtitle}>
            Master {problem.topic} ({problem.difficulty}) with these extra questions.
          </Text>

          {similarProblems.map((item, idx) => {
            const result = practiceResults[item.id];
            const showExp = practiceExplanations[item.id];
            return (
              <View key={item.id} style={styles.practiceCard}>
                <Text style={styles.practiceQuestion}>
                  {idx + 1}. {item.question}
                </Text>

                <View style={styles.practiceInputRow}>
                  <AppTextInput
                    value={practiceInputs[item.id] || ''}
                    onChangeText={(text) =>
                      setPracticeInputs((prev) => ({ ...prev, [item.id]: text }))
                    }
                    placeholder="Your answer"
                    autoCapitalize="none"
                    style={styles.practiceInput}
                  />
                  <AppButton
                    title="Submit"
                    size="sm"
                    fullWidth={false}
                    onPress={() => handlePracticeSubmit(item)}
                    disabled={!(practiceInputs[item.id] || '').trim()}
                    style={styles.practiceSubmitBtn}
                  />
                </View>

                {result !== undefined ? (
                  <Text
                    style={[
                      styles.practiceResultText,
                      { color: result ? colors.success : colors.danger },
                    ]}
                  >
                    {result ? 'Correct!' : `Not quite — correct answer: ${item.answer}`}
                  </Text>
                ) : null}

                <TouchableOpacity
                  onPress={() => {
                    const next = !showExp;
                    setPracticeExplanations((prev) => ({
                      ...prev,
                      [item.id]: next,
                    }));
                    showAck(
                      next ? 'Explanation Shown' : 'Explanation Hidden',
                      next
                        ? 'Showing the explanation for this practice problem.'
                        : 'The explanation was hidden.'
                    );
                  }}
                >
                  <Text style={styles.explanationToggle}>
                    {showExp ? 'Hide Explanation' : 'View Explanation'}
                  </Text>
                </TouchableOpacity>

                {showExp ? <Text style={styles.practiceExplanation}>{item.explanation}</Text> : null}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: fontSizes.md,
    color: colors.mutedText,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  questionText: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    lineHeight: 28,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.danger,
    fontWeight: fontWeights.semibold,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
  },
  encouragementText: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  attemptInput: {
    marginBottom: spacing.md,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  feedbackText: {
    flex: 1,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
  },
  hintEmoji: {
    fontSize: 20,
  },
  hintBox: {
    backgroundColor: colors.accentLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  hintLabel: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: '#B45309',
    marginBottom: 2,
  },
  hintText: {
    fontSize: fontSizes.sm,
    color: colors.text,
    lineHeight: 20,
  },
  hintActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  hintBtn: {
    flex: 1,
  },
  retryLink: {
    fontSize: fontSizes.xs,
    color: colors.primary,
    fontWeight: fontWeights.bold,
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
    alignItems: 'flex-start',
  },
  stepNumberCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    marginTop: 2,
  },
  stepNumberText: {
    color: colors.white,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.extrabold,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  formulaBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xs,
  },
  formulaText: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.primaryDark,
  },
  stepExplanation: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    lineHeight: 20,
  },
  finalAnswerCard: {
    backgroundColor: colors.successLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.success,
    marginTop: spacing.xs,
  },
  finalAnswerLabel: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.success,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  finalAnswerValue: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
  },
  lockedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  lockedText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.primaryDark,
    fontWeight: fontWeights.medium,
    lineHeight: 20,
  },
  practiceSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  practiceCard: {
    backgroundColor: colors.inputBackground,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  practiceQuestion: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  practiceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  practiceInput: {
    flex: 1,
    marginBottom: 0,
  },
  practiceSubmitBtn: {
    height: 52,
    paddingHorizontal: spacing.lg,
  },
  practiceResultText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    marginTop: spacing.sm,
  },
  explanationToggle: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.primary,
    marginTop: spacing.sm,
  },
  practiceExplanation: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    marginTop: spacing.xs,
    lineHeight: 18,
  },
});
