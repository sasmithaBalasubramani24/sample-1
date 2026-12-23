import React, { useMemo, useState } from 'react';
import {
  RefreshControl,
  SafeAreaView,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import { useAck } from '../components/AckDialog';
import FilterBar from '../components/FilterBar';
import ProblemCard from '../components/ProblemCard';
import SummaryCards from '../components/SummaryCards';
import { useAuth } from '../context/AuthContext';
import { useProblems } from '../context/ProblemContext';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';
import {
  computeProblemSummary,
  filterProblems,
  groupProblemsByTopic,
} from '../utils/mathUtils';

function formatToday() {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export default function HomeScreen({ navigation }) {
  const { showAck, confirm } = useAck();
  const { user, logout } = useAuth();
  const { problems, storageError, refreshProblems } = useProblems();
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters] = useState({
    topic: 'All',
    difficulty: 'All',
    status: 'All',
  });

  const summary = useMemo(() => computeProblemSummary(problems), [problems]);

  const filteredProblems = useMemo(
    () => filterProblems(problems, filters),
    [problems, filters]
  );

  const sections = useMemo(
    () => groupProblemsByTopic(filteredProblems),
    [filteredProblems]
  );

  const handleLogout = () => {
    confirm('Log Out', 'Are you sure you want to log out of MathLens?', {
      confirmLabel: 'Log Out',
      destructive: true,
      onCancel: () => showAck('Logout Cancelled', 'You are still logged in.'),
      onConfirm: async () => {
        const result = await logout();
        if (result?.ok === false) {
          showAck('Logout Failed', result.error || 'Could not log out. Please try again.');
          return;
        }
        showAck('Logged Out', 'You have been logged out successfully.');
      },
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshProblems();
      showAck('Refreshed', 'Your problem list was refreshed.');
    } catch (err) {
      showAck('Refresh Failed', 'Could not refresh problems. Please try again.');
    } finally {
      setRefreshing(false);
    }
  };

  const firstName = (user?.name || 'Student').split(' ')[0];

  const renderHeader = () => (
    <View style={styles.listHeader}>
      {/* Top greeting header */}
      <View style={styles.topRow}>
        <View style={styles.greetingCol}>
          <Text style={styles.greeting}>Hi, {firstName} 👋</Text>
          <Text style={styles.dateText}>{formatToday()}</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Log out"
          onPress={handleLogout}
          style={styles.logoutButton}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        </TouchableOpacity>
      </View>

      {/* Welcome CTA Banner */}
      <View style={styles.bannerCard}>
        <Text style={styles.bannerTitle}>Ready to solve some maths today?</Text>
        <Text style={styles.bannerSubtitle}>
          Snap a handwritten or printed question for hints, step-by-step explanations, and extra
          practice.
        </Text>
        <View style={styles.bannerActions}>
          <AppButton
            title="Scan / Upload Problem"
            icon="camera"
            variant="secondary"
            onPress={() => {
              showAck('Opening Scanner', 'Opening the problem scanner.', () => {
                navigation.navigate('ScanProblem');
              });
            }}
            style={styles.scanCta}
          />
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              showAck('Opening Report', 'Opening your topic-wise weakness report.', () => {
                navigation.navigate('WeaknessReport');
              });
            }}
            style={styles.reportButton}
          >
            <Ionicons name="bar-chart" size={18} color={colors.white} />
            <Text style={styles.reportButtonText}>Topic Report</Text>
          </TouchableOpacity>
        </View>
      </View>

      {storageError ? (
        <View style={styles.warningBanner}>
          <Ionicons name="warning-outline" size={18} color={colors.warning} />
          <Text style={styles.warningText}>{storageError}</Text>
        </View>
      ) : null}

      {/* Summary Cards + progress bar */}
      <SummaryCards summary={summary} />

      {/* Filters */}
      {problems.length > 0 ? <FilterBar filters={filters} onChange={setFilters} /> : null}
    </View>
  );

  const renderEmptyState = () => {
    const isFiltered =
      problems.length > 0 &&
      (filters.topic !== 'All' || filters.difficulty !== 'All' || filters.status !== 'All');

    return (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyEmoji}>{isFiltered ? '🔍' : '📸'}</Text>
        <Text style={styles.emptyTitle}>
          {isFiltered
            ? 'No problems match these filters'
            : 'No problems solved yet. Scan your first maths question!'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {isFiltered
            ? 'Try resetting the topic, difficulty, or status filters above.'
            : 'Use your camera or upload a picture to see step-by-step explanations.'}
        </Text>
        <AppButton
          title={isFiltered ? 'Reset Filters' : 'Scan First Problem'}
          icon={isFiltered ? 'refresh-outline' : 'camera-outline'}
          onPress={() => {
            if (isFiltered) {
              setFilters({ topic: 'All', difficulty: 'All', status: 'All' });
              showAck('Filters Reset', 'All filters have been cleared.');
            } else {
              showAck('Opening Scanner', 'Opening the problem scanner.', () => {
                navigation.navigate('ScanProblem');
              });
            }
          }}
          fullWidth={false}
          style={styles.emptyButton}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProblemCard
            problem={item}
            onPress={() => {
              showAck('Opening Solution', `Opening solution for "${item.question}".`, () => {
                navigation.navigate('Solution', { problemId: item.id, problem: item });
              });
            }}
          />
        )}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.topicDot, { backgroundColor: section.color }]} />
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            <View style={[styles.countPill, { backgroundColor: `${section.color}1A` }]}>
              <Text style={[styles.countText, { color: section.color }]}>{section.count}</Text>
            </View>
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />

      {/* Floating camera / + button */}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Scan a new maths problem"
        activeOpacity={0.85}
        onPress={() => {
          showAck('Opening Scanner', 'Opening the problem scanner.', () => {
            navigation.navigate('ScanProblem');
          });
        }}
        style={styles.fab}
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 104,
  },
  listHeader: {
    marginBottom: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greetingCol: {
    flex: 1,
  },
  greeting: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
  },
  dateText: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    marginTop: 2,
    fontWeight: fontWeights.medium,
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerCard: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...shadows.lg,
  },
  bannerTitle: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.extrabold,
    color: colors.white,
    marginBottom: spacing.xs,
  },
  bannerSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.primaryLight,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  bannerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  scanCta: {
    flex: 1,
  },
  reportButton: {
    height: 50,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reportButtonText: {
    color: colors.white,
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningLight,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  warningText: {
    flex: 1,
    color: colors.warning,
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topicDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    marginRight: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
  },
  countPill: {
    minWidth: 28,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
  },
  countText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  emptyEmoji: {
    fontSize: 44,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  emptyButton: {
    paddingHorizontal: spacing.xxl,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xxl,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
});
