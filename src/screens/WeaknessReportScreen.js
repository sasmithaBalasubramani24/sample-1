import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import { useAck } from '../components/AckDialog';
import { useProblems } from '../context/ProblemContext';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';
import { computeProblemSummary, computeWeaknessReport } from '../utils/mathUtils';

export default function WeaknessReportScreen({ navigation }) {
  const { showAck } = useAck();
  const { problems } = useProblems();
  const report = useMemo(() => computeWeaknessReport(problems), [problems]);
  const summary = useMemo(() => computeProblemSummary(problems), [problems]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[styles.flex, { opacity: fadeAnim }]}>
        <ScrollView contentContainerStyle={styles.content}>
          {/* Overall Header */}
          <View style={styles.heroCard}>
            <Text style={styles.heroTitle}>Your Topic-Wise Learning Report</Text>
            <Text style={styles.heroSubtitle}>
              {summary.progressText} across {summary.topicsCovered} topic
              {summary.topicsCovered === 1 ? '' : 's'}.
            </Text>
            <View style={styles.badgesRow}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeValue}>{report.strongTopics.length}</Text>
                <Text style={styles.heroBadgeLabel}>Strong Topics</Text>
              </View>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeValue}>{report.weakTopics.length}</Text>
                <Text style={styles.heroBadgeLabel}>Need Focus</Text>
              </View>
            </View>
          </View>

          {report.topics.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>📊</Text>
              <Text style={styles.emptyTitle}>No practice data yet</Text>
              <Text style={styles.emptyText}>
                Solve a few maths problems to unlock your personalised topic-wise report.
              </Text>
              <AppButton
                title="Scan a Problem"
                icon="camera-outline"
                onPress={() => {
                  showAck('Opening Scanner', 'Opening the problem scanner.', () => {
                    navigation.navigate('ScanProblem');
                  });
                }}
                fullWidth={false}
              />
            </View>
          ) : (
            <>
              {/* Topic Performance Bars */}
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Topic Accuracy Breakdown</Text>
                {report.topics.map((item) => {
                  const statusColor =
                    item.strength === 'strong'
                      ? colors.success
                      : item.strength === 'weak'
                        ? colors.danger
                        : colors.warning;
                  const statusLabel =
                    item.strength === 'strong'
                      ? 'Strong'
                      : item.strength === 'weak'
                        ? 'Needs Practice'
                        : 'Improving';

                  return (
                    <View key={item.topic} style={styles.topicRow}>
                      <View style={styles.topicHeader}>
                        <View style={styles.topicTitleWrap}>
                          <View style={[styles.dot, { backgroundColor: item.color }]} />
                          <Text style={styles.topicName}>{item.topic}</Text>
                        </View>
                        <View style={styles.topicRight}>
                          <Text style={[styles.accuracyText, { color: statusColor }]}>
                            {item.accuracy}%
                          </Text>
                          <View
                            style={[
                              styles.strengthPill,
                              { backgroundColor: `${statusColor}1A` },
                            ]}
                          >
                            <Text style={[styles.strengthText, { color: statusColor }]}>
                              {statusLabel}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            { width: `${item.accuracy}%`, backgroundColor: statusColor },
                          ]}
                        />
                      </View>

                      <Text style={styles.metaText}>
                        {item.solved} solved • {item.incorrect} incorrect • {item.pending} pending
                        {item.practiceCount > 0 ? ` • ${item.practiceCount} practice attempts` : ''}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Strong Topics */}
              {report.strongTopics.length > 0 ? (
                <View style={styles.card}>
                  <View style={styles.iconHeading}>
                    <Ionicons name="trophy" size={20} color={colors.success} />
                    <Text style={styles.sectionTitle}>Strong Topics</Text>
                  </View>
                  <View style={styles.pillWrap}>
                    {report.strongTopics.map((item) => (
                      <View key={`strong-${item.topic}`} style={styles.strongPill}>
                        <Text style={styles.strongPillText}>
                          {item.topic} ({item.accuracy}%)
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              {/* Recommendations */}
              <View style={styles.card}>
                <View style={styles.iconHeading}>
                  <Ionicons name="compass" size={20} color={colors.primary} />
                  <Text style={styles.sectionTitle}>Recommended Next Practice</Text>
                </View>
                {report.recommendations.length === 0 ? (
                  <Text style={styles.metaText}>
                    Amazing work! You are doing strongly across every topic you tried.
                  </Text>
                ) : (
                  report.recommendations.map((rec) => (
                    <View
                      key={`rec-${rec.topic}`}
                      style={[
                        styles.recCard,
                        {
                          borderLeftColor:
                            rec.priority === 'high' ? colors.danger : colors.warning,
                        },
                      ]}
                    >
                      <Text style={styles.recTopic}>{rec.topic}</Text>
                      <Text style={styles.recReason}>{rec.reason}</Text>
                    </View>
                  ))
                )}

                <AppButton
                  title="Practice Another Problem"
                  icon="camera-outline"
                  onPress={() => {
                    showAck('Opening Scanner', 'Opening the problem scanner for more practice.', () => {
                      navigation.navigate('ScanProblem');
                    });
                  }}
                  style={styles.practiceBtn}
                />
              </View>
            </>
          )}
        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  heroCard: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...shadows.lg,
  },
  heroTitle: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.extrabold,
    color: colors.white,
  },
  heroSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.primaryLight,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  heroBadge: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  heroBadgeValue: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.extrabold,
    color: colors.white,
  },
  heroBadgeLabel: {
    fontSize: fontSizes.xs,
    color: colors.primaryLight,
    fontWeight: fontWeights.semibold,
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
  iconHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  topicRow: {
    marginTop: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  topicTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.sm,
  },
  topicName: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  topicRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  accuracyText: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.extrabold,
  },
  strengthPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.pill,
  },
  strengthText: {
    fontSize: 11,
    fontWeight: fontWeights.bold,
  },
  barTrack: {
    height: 10,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
    marginBottom: spacing.xs + 2,
  },
  barFill: {
    height: '100%',
    borderRadius: borderRadius.pill,
  },
  metaText: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    lineHeight: 18,
  },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  strongPill: {
    backgroundColor: colors.successLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.pill,
  },
  strongPillText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.success,
  },
  recCard: {
    backgroundColor: colors.inputBackground,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderLeftWidth: 4,
  },
  recTopic: {
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: 2,
  },
  recReason: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    lineHeight: 18,
  },
  practiceBtn: {
    marginTop: spacing.md,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyEmoji: {
    fontSize: 44,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  emptyText: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
});
