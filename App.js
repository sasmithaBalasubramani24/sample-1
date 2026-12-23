import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ProblemProvider } from './src/context/ProblemContext';
import { AckProvider } from './src/components/AckDialog';
import AuthStack from './src/navigation/AuthStack';
import AppStack from './src/navigation/AppStack';
import { colors, fontSizes, fontWeights, spacing } from './src/theme';

function RootNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingEmoji}>📐</Text>
        <Text style={styles.loadingBrand}>MathLens</Text>
        <ActivityIndicator size="large" color={colors.primary} style={styles.spinner} />
        <Text style={styles.loadingText}>Checking your saved session…</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AckProvider>
        <AuthProvider>
          <ProblemProvider>
            <StatusBar style="dark" />
            <RootNavigator />
          </ProblemProvider>
        </AuthProvider>
      </AckProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.xxl,
  },
  loadingEmoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  loadingBrand: {
    fontSize: fontSizes.xxxl,
    fontWeight: fontWeights.extrabold,
    color: colors.primary,
    marginBottom: spacing.lg,
  },
  spinner: {
    marginBottom: spacing.md,
  },
  loadingText: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    fontWeight: fontWeights.medium,
  },
});
