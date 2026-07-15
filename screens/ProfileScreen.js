import { useState } from 'react';
import { View, Text, Pressable, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import Logo from '../components/Logo';
import { signOut } from '../lib/auth';
import { colors, spacing, typography, radius, borders } from '../constants/theme';

export default function ProfileScreen({ session }) {
  const [loading, setLoading] = useState(false);

  const user = session?.user;
  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User';
  const email = user?.email || '';

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await signOut();
              // onAuthStateChange in App.js will handle navigation back to AuthScreen
            } catch (err) {
              Alert.alert('Error', err.message || 'Failed to sign out');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Logo size="sm" />
        <View style={styles.logoTextWrap}>
          <Text style={styles.logoPark}>Park</Text>
          <Text style={styles.logoEasy}>Easy</Text>
        </View>
      </View>

      <Text style={styles.pageTitle}>Profile</Text>
      <Text style={styles.pageSubtitle}>Your account details</Text>

      {/* User Info Card */}
      <View style={styles.card}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{displayName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.userName}>{displayName}</Text>
        <Text style={styles.userEmail}>{email}</Text>
      </View>

      {/* Sign Out Button */}
      <Pressable
        style={({ pressed }) => [
          styles.signOutButton,
          pressed && styles.signOutPressed,
          loading && styles.signOutDisabled,
        ]}
        onPress={handleSignOut}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.error} />
        ) : (
          <Text style={styles.signOutText}>Sign Out</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  logoTextWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  logoPark: { ...typography.h1, color: colors.textPrimary },
  logoEasy: { ...typography.h1, color: colors.primary },
  pageTitle: { ...typography.h1, color: colors.textPrimary, marginTop: spacing.md },
  pageSubtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    ...borders.card,
    marginBottom: spacing.lg,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryMuted,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },
  userName: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  userEmail: {
    ...typography.body,
    color: colors.textSecondary,
  },
  signOutButton: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.error,
  },
  signOutPressed: {
    opacity: 0.7,
  },
  signOutDisabled: {
    opacity: 0.5,
  },
  signOutText: {
    ...typography.labelBold,
    color: colors.error,
  },
});
