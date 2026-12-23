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
import { validateRegisterForm } from '../utils/validation';

export default function RegisterScreen({ navigation }) {
  const { showAck } = useAck();
  const { register, activateSession } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { errors, isValid } = useMemo(
    () => validateRegisterForm({ name, email, password, confirmPassword }),
    [name, email, password, confirmPassword]
  );

  const handleRegister = async () => {
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    if (!isValid || submitting) return;

    setSubmitting(true);
    setAuthError('');
    try {
      const result = await register({ name, email, password });
      if (!result.ok) {
        setAuthError(result.error || 'Could not create your account. Please try again.');
        showAck('Registration Failed', result.error || 'Could not create your account. Please try again.');
        return;
      }
      showAck('Registration Successful', `Account created for ${result.user?.name || 'you'}.`, () => {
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
            <Text style={styles.emoji}>🚀</Text>
            <Text style={styles.title}>Join MathLens</Text>
            <Text style={styles.subtitle}>
              Create your free student profile and start mastering maths.
            </Text>
          </View>

          <View style={styles.card}>
            {authError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.errorBannerText}>{authError}</Text>
              </View>
            ) : null}

            <AppTextInput
              label="Full Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (authError) setAuthError('');
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
              placeholder="Aarav Sharma"
              leftIcon="person-outline"
              autoCapitalize="words"
              error={touched.name ? errors.name : ''}
            />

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
              placeholder="At least 6 characters"
              leftIcon="lock-closed-outline"
              secureTextEntry
              error={touched.password ? errors.password : ''}
            />

            <AppTextInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (authError) setAuthError('');
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
              placeholder="Re-enter your password"
              leftIcon="shield-checkmark-outline"
              secureTextEntry
              error={touched.confirmPassword ? errors.confirmPassword : ''}
            />

            <AppButton
              title="Register"
              icon="person-add-outline"
              onPress={handleRegister}
              disabled={!isValid}
              loading={submitting}
              size="lg"
              style={styles.submitButton}
            />
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity
              onPress={() => {
                showAck('Opening Login', 'Opening the login screen.', () => {
                  navigation.navigate('Login');
                });
              }}
            >
              <Text style={styles.linkText}>Login</Text>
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
    paddingVertical: spacing.xl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emoji: {
    fontSize: 42,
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
    marginBottom: spacing.md,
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
