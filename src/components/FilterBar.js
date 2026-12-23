import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAck } from './AckDialog';
import { borderRadius, colors, fontSizes, fontWeights, spacing } from '../theme';
import { DIFFICULTIES, TOPICS } from '../utils/mathUtils';

const STATUS_FILTERS = [
  { key: 'All', label: 'All Status' },
  { key: 'solved', label: 'Solved' },
  { key: 'pending', label: 'Pending' },
  { key: 'incorrect', label: 'Incorrect' },
];

function Chip({ label, active, onPress, activeColor = colors.primary }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.chip,
        active && { backgroundColor: activeColor, borderColor: activeColor },
      ]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function FilterBar({ filters, onChange }) {
  const { showAck } = useAck();
  const hasActiveFilter =
    filters.topic !== 'All' || filters.difficulty !== 'All' || filters.status !== 'All';

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Filter Problems</Text>
        {hasActiveFilter ? (
          <TouchableOpacity
            onPress={() => {
              onChange({ topic: 'All', difficulty: 'All', status: 'All' });
              showAck('Filters Reset', 'All filters have been cleared.');
            }}
          >
            <Text style={styles.clearText}>Reset</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {['All', ...TOPICS].map((topic) => (
          <Chip
            key={`topic-${topic}`}
            label={topic === 'All' ? 'All Topics' : topic}
            active={filters.topic === topic}
            onPress={() => {
              onChange({ ...filters, topic });
              showAck(
                'Topic Filter Applied',
                topic === 'All' ? 'Showing problems from all topics.' : `Showing ${topic} problems.`
              );
            }}
          />
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {['All', ...DIFFICULTIES].map((difficulty) => (
          <Chip
            key={`diff-${difficulty}`}
            label={difficulty === 'All' ? 'All Levels' : difficulty}
            active={filters.difficulty === difficulty}
            activeColor={colors.secondary}
            onPress={() => {
              onChange({ ...filters, difficulty });
              showAck(
                'Difficulty Filter Applied',
                difficulty === 'All'
                  ? 'Showing all difficulty levels.'
                  : `Showing ${difficulty} problems.`
              );
            }}
          />
        ))}

        <View style={styles.divider} />

        {STATUS_FILTERS.map((item) => (
          <Chip
            key={`status-${item.key}`}
            label={item.label}
            active={filters.status === item.key}
            activeColor={
              item.key === 'solved'
                ? colors.success
                : item.key === 'incorrect'
                  ? colors.danger
                  : item.key === 'pending'
                    ? colors.warning
                    : colors.primaryDark
            }
            onPress={() => {
              onChange({ ...filters, status: item.key });
              showAck(
                'Status Filter Applied',
                item.key === 'All'
                  ? 'Showing problems of all statuses.'
                  : `Showing ${item.label.toLowerCase()} problems.`
              );
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs + 2,
  },
  sectionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.bold,
    color: colors.mutedText,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  clearText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
    color: colors.primary,
  },
  chipRow: {
    paddingVertical: spacing.xs,
    gap: spacing.xs + 2,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.semibold,
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: colors.border,
    marginHorizontal: spacing.xs,
  },
});
