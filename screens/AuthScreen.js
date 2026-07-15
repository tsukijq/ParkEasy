import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Modal,
} from 'react-native';
import Logo from '../components/Logo';
import { signIn, signUp, signOut } from '../lib/auth';
import { colors, spacing, typography, radius, borders, shadows } from '../constants/theme';

// Centered modal alert — used for both errors (e.g. incorrect credentials)
// and success messages (e.g. account created). Matches the same overlay +
// centered card pattern already used for the calendar/time picker modals
// elsewhere in the app, so it feels consistent rather than introducing a
// new visual language.
function CenteredAlert({ visible, type, title, message, onDismiss }) {
  const isError = type === 'error';
  const accentColor = isError ? colors.error : colors.success;
  const icon = isError ? '⚠️' : '✓';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.overlay}>
        <View style={styles.alertCard}>
          <View style={[styles.alertIconWrap, { backgroundColor: isError ? colors.errorLight : colors.successLight }]}>
            <Text style={[styles.alertIcon, { color: accentColor }]}>{icon}</Text>
          </View>
          <Text style={styles.alertTitle}>{title}</Text>
          <Text style={styles.alertMessage}>{message}</Text>
          <Pressable
            style={({ pressed }) => [
              styles.alertButton,
              { backgroundColor: accentColor },
              pressed && styles.alertButtonPressed,
            ]}
            onPress={onDismiss}
          >
            <Text style={styles.alertButtonText}>OK</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export default function AuthScreen() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const isSignup = mode === 'signup';
  const alertVisible = !!(error || successMessage);
  const alertType = error ? 'error' : 'success';
  const alertTitle = error ? 'Login Failed' : 'Success';
  const alertMessage = error || successMessage;

  const dismissAlert = () => {
    setError('');
    setSuccessMessage('');
  };

  const getErrorMessage = (err) => {
    const msg = err?.message || '';
    if (msg.includes('Invalid login credentials')) return 'Incorrect email or password.';
    if (msg.includes('User already registered')) return 'An account with this email already exists.';
    if (msg.includes('Password should be at least')) return 'Password must be at least 6 characters.';
    if (msg.includes('Unable to validate email')) return 'Please enter a valid email address.';
    if (msg.includes('Email rate limit exceeded')) return 'Too many attempts. Please wait a moment.';
    if (msg.includes('fetch') || msg.includes('network')) return 'Network error. Check your connection.';
    return msg || 'Something went wrong. Please try again.';
  };

  const handleSubmit = async () => {
    setError('');
    setSuccessMessage('');
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      if (isSignup) {
        const data = await signUp({
          email: email.trim(),
          password,
          displayName: displayName.trim() || undefined,
          studentId: studentId.trim() || undefined,
        });
        // Handle "repeated signup" — Supabase returns a user with empty identities
        // array to avoid revealing if the email is taken.
        if (data?.user && data.user.identities && data.user.identities.length === 0) {
          setError('An account with this email already exists. Try signing in instead.');
          return;
        }
        // Account created successfully. Sign out the auto-created session
        // so the user must manually log in.
        await signOut();
        // Clear form and switch to login mode
        setEmail('');
        setPassword('');
        setDisplayName('');
        setStudentId('');
        setMode('login');
        setSuccessMessage('Account created! Please log in to continue.');
      } else {
        await signIn({ email: email.trim(), password });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setMode(isSignup ? 'login' : 'signup');
    setError('');
    setSuccessMessage('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Centered modal alert, shown on top of everything else */}
      <CenteredAlert
        visible={alertVisible}
        type={alertType}
        title={alertTitle}
        message={alertMessage}
        onDismiss={dismissAlert}
      />

      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <View style={styles.logoSection}>
            <Logo size="lg" />
            <View style={styles.wordmarkRow}>
              <Text style={styles.wordPark}>Park</Text>
              <Text style={styles.wordEasy}>Easy</Text>
            </View>
            <Text style={styles.tagline}>Smart Parking, Simplified</Text>
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </Text>
            <Text style={styles.formSubtitle}>
              {isSignup
                ? 'Sign up to start booking parking spots'
                : 'Sign in to manage your bookings'}
            </Text>

            {isSignup && (
              <>
                <Text style={styles.fieldLabel}>Display Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Your name"
                  placeholderTextColor={colors.textTertiary}
                  value={displayName}
                  onChangeText={setDisplayName}
                  autoCapitalize="words"
                />

                <Text style={styles.fieldLabel}>Student ID (optional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2024-00123"
                  placeholderTextColor={colors.textTertiary}
                  value={studentId}
                  onChangeText={setStudentId}
                />
              </>
            )}

            <Text style={styles.fieldLabel}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@email.com"
              placeholderTextColor={colors.textTertiary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={colors.textTertiary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {/* Submit */}
            <Pressable
              style={({ pressed }) => [
                styles.submitButton,
                loading && styles.submitLoading,
                pressed && !loading && styles.submitPressed,
              ]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.buttonText} />
              ) : (
                <Text style={styles.submitText}>
                  {isSignup ? 'Create Account' : 'Sign In'}
                </Text>
              )}
            </Pressable>

            {/* Toggle mode */}
            <Pressable style={styles.toggleRow} onPress={toggleMode}>
              <Text style={styles.toggleText}>
                {isSignup
                  ? 'Already have an account? '
                  : "Don't have an account? "}
              </Text>
              <Text style={styles.toggleLink}>
                {isSignup ? 'Sign In' : 'Sign Up'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xl,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  wordmarkRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  wordPark: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 },
  wordEasy: { fontSize: 28, fontWeight: '800', color: colors.primary, letterSpacing: -0.5 },
  tagline: { ...typography.body, color: colors.textSecondary },

  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...borders.card,
  },
  formTitle: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  formSubtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },

  fieldLabel: {
    ...typography.captionBold,
    color: colors.textSecondary,
    marginBottom: spacing.xs + 2,
    marginTop: spacing.sm,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    ...borders.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    ...typography.body,
    color: colors.textPrimary,
  },

  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md - 2,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  submitLoading: { opacity: 0.7 },
  submitPressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },
  submitText: { color: colors.buttonText, ...typography.button },

  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  toggleText: { ...typography.body, color: colors.textSecondary },
  toggleLink: { ...typography.labelBold, color: colors.primary },

  // Centered modal alert
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 37, 54, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  alertCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    ...borders.card,
    padding: spacing.lg,
    alignItems: 'center',
    ...shadows.float,
  },
  alertIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  alertIcon: { fontSize: 26 },
  alertTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  alertMessage: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  alertButton: {
    width: '100%',
    borderRadius: radius.md,
    paddingVertical: spacing.md - 2,
    alignItems: 'center',
  },
  alertButtonPressed: { opacity: 0.88 },
  alertButtonText: {
    color: '#FFFFFF',
    ...typography.button,
  },
});