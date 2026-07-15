import { View, Text, ScrollView, StyleSheet } from 'react-native';
import FeatureCard from '../components/FeatureCard';
import PrimaryButton from '../components/PrimaryButton';
import OutlineButton from '../components/OutlineButton';
import Logo from '../components/Logo';
import { colors, spacing, typography, radius, borders } from '../constants/theme';

export default function HomeScreen({ onBookNow, onViewBookings }) {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Logo size="sm" />
        <View style={styles.logoTextWrap}>
          <Text style={styles.logoPark}>Park</Text>
          <Text style={styles.logoEasy}>Easy</Text>
        </View>
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>
          Find & Book Parking Spots Instantly
        </Text>
        <Text style={styles.heroBody}>
          Reserve your parking spot in seconds. Available across multiple
          locations with real-time availability.
        </Text>
        <PrimaryButton title="Book Parking Now →" onPress={onBookNow} />
      </View>

      {/* Features */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Why Choose ParkEasy?</Text>
        <View style={styles.featureRow}>
          <FeatureCard
            icon="📍"
            title="Multiple Locations"
            description="Downtown, airport, malls and more"
          />
          <FeatureCard
            icon="⚡"
            title="Instant Booking"
            description="Real-time availability & confirmation"
          />
        </View>
        <View style={styles.featureRow}>
          <FeatureCard
            icon="🔒"
            title="Secure & Safe"
            description="24/7 CCTV monitored facilities"
          />
          <FeatureCard
            icon="💰"
            title="Best Prices"
            description="From ₱30/hr with special discounts"
          />
        </View>
      </View>

      {/* CTA Card */}
      <View style={styles.ctaCard}>
        <Text style={styles.ctaTitle}>Ready to Park Hassle-Free?</Text>
        <Text style={styles.ctaBody}>
          Join thousands of drivers who save time finding parking every day.
        </Text>
        <PrimaryButton title="Book Now" onPress={onBookNow} />
        <View style={styles.spacer} />
        <OutlineButton title="View My Bookings" onPress={onViewBookings} />
      </View>

      <View style={styles.bottomPad} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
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
  logoPark: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  logoEasy: {
    ...typography.h1,
    color: colors.primary,
  },
  hero: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  heroTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  heroBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.sm + 4,
  },
  featureRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  ctaCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...borders.card,
  },
  ctaTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  ctaBody: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  spacer: {
    height: spacing.sm,
  },
  bottomPad: {
    height: 100,
  },
});
