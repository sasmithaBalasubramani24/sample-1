import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
import { useAuth } from '../context/AuthContext';
import { borderRadius, colors, fontSizes, fontWeights, shadows, spacing } from '../theme';
import { validateLoginForm } from '../utils/validation';

export default function LoginScreen({ navigation }) {
  const { showAck } = useAck();
  const { login, activateSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { errors, isValid } = useMemo(
    () => validateLoginForm({ email, password }),
    [email, password]
  );

  const handleLogin = async () => {
    setTouched({ email: true, password: true });
    if (!isValid || submitting) return;

    setSubmitting(true);
    setAuthError('');
    try {
      const result = await login({ email, password });
      if (!result.ok) {
        setAuthError(result.error || 'Could not log in. Please try again.');
        showAck('Login Failed', result.error || 'Could not log in. Please try again.');
        return;
      }
      showAck('Login Successful', `Welcome back, ${result.user?.name || 'student'}!`, () => {
        activateSession(result.user);
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.emoji}>👋</Text>
            <Text style={styles.title}>Welcome back!</Text>
            <Text style={styles.subtitle}>Log in to continue solving maths with MathLens.</Text>
          </View>

          <View style={styles.card}>
            {authError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.errorBannerText}>{authError}</Text>
              </View>
            ) : null}

            <AppTextInput
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (authError) setAuthError('');
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              placeholder="student@example.com"
              leftIcon="mail-outline"
              keyboardType="email-address"
              autoCapitalize="none"
              error={touched.email ? errors.email : ''}
            />

            <AppTextInput
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (authError) setAuthError('');
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder="Enter your password"
              leftIcon="lock-closed-outline"
              secureTextEntry
              error={touched.password ? errors.password : ''}
            />

            <AppButton
              title="Login"
              icon="log-in-outline"
              onPress={handleLogin}
              disabled={!isValid}
              loading={submitting}
              size="lg"
              style={styles.submitButton}
            />
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>New here? </Text>
            <TouchableOpacity
              onPress={() => {
                showAck('Opening Registration', 'Opening the create-account screen.', () => {
                  navigation.navigate('Register');
                });
              }}
            >
              <Text style={styles.linkText}>Register</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  emoji: {
    fontSize: 44,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.extrabold,
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSizes.md,
    color: colors.mutedText,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.md,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerLight,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.danger,
    fontWeight: fontWeights.semibold,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: fontSizes.md,
    color: colors.mutedText,
  },
  linkText: {
    fontSize: fontSizes.md,
    color: colors.primary,
    fontWeight: fontWeights.bold,
  },
});
