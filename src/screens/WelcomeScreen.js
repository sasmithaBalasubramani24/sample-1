import React, { useEffect, useRef } from 'react';
import { Animated, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import { useAck } from '../components/AckDialog';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';

export default function WelcomeScreen({ navigation }) {
  const { showAck } = useAck();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View
        style={[
          styles.container,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        <View style={styles.heroCard}>
          <View style={styles.emojiCluster}>
            <Text style={styles.mainEmoji}>📐</Text>
            <View style={styles.badgeTop}>
              <Text style={styles.badgeEmoji}>➕</Text>
            </View>
            <View style={styles.badgeRight}>
              <Text style={styles.badgeEmoji}>π</Text>
            </View>
            <View style={styles.badgeBottom}>
              <Text style={styles.badgeEmoji}>✖️</Text>
            </View>
          </View>

          <Text style={styles.appName}>MathLens</Text>
          <Text style={styles.tagline}>Snap. Solve. Understand.</Text>
          <Text style={styles.description}>
            Photograph handwritten or printed maths problems and learn step-by-step with smart
            hints, practice questions, and topic reports.
          </Text>
        </View>

        <View style={styles.highlightsRow}>
          <View style={[styles.pill, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.pillText, { color: colors.primaryDark }]}>📸 Snap & OCR</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: colors.successLight }]}>
            <Text style={[styles.pillText, { color: colors.success }]}>💡 Smart Hints</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: colors.accentLight }]}>
            <Text style={[styles.pillText, { color: '#B45309' }]}>📊 Topic Stats</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <AppButton
            title="Login"
            icon="log-in-outline"
            size="lg"
            onPress={() => {
              showAck('Opening Login', 'Opening the login screen.', () => {
                navigation.navigate('Login');
              });
            }}
            style={styles.loginButton}
          />
          <AppButton
            title="Register"
            icon="person-add-outline"
            variant="outline"
            size="lg"
            onPress={() => {
              showAck('Opening Registration', 'Opening the create-account screen.', () => {
                navigation.navigate('Register');
              });
            }}
          />
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xl,
    justifyContent: 'space-between',
  },
  heroCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  emojiCluster: {
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    ...shadows.lg,
  },
  mainEmoji: {
    fontSize: 64,
  },
  badgeTop: {
    position: 'absolute',
    top: 4,
    left: 6,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  badgeRight: {
    position: 'absolute',
    top: 22,
    right: -6,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  badgeBottom: {
    position: 'absolute',
    bottom: 6,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  badgeEmoji: {
    fontSize: 18,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  appName: {
    fontSize: fontSizes.display,
    fontWeight: fontWeights.extrabold,
    color: colors.primary,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    color: colors.text,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: fontSizes.md,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 23,
    maxWidth: 320,
  },
  highlightsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: borderRadius.pill,
  },
  pillText: {
    fontSize: fontSizes.xs,
    fontWeight: fontWeights.bold,
  },
  actions: {
    paddingBottom: spacing.md,
  },
  loginButton: {
    marginBottom: spacing.md,
  },
});
