import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, spacing, typography, radius, borders } from '../constants/theme';

export default function BookingCard({ booking, onCancel }) {
  const isActive = booking.status === 'active';
  const isCancelled = booking.status === 'cancelled';

  const getBadgeStyle = () => {
    if (isActive) return styles.badgeActive;
    if (isCancelled) return styles.badgeCancelled;
    return styles.badgeDone;
  };

  const getBadgeTextStyle = () => {
    if (isActive) return styles.badgeTextActive;
    if (isCancelled) return styles.badgeTextCancelled;
    return styles.badgeTextDone;
  };

  const getBadgeLabel = () => {
    if (isActive) return 'Active';
    if (isCancelled) return 'Cancelled';
    return 'Completed';
  };

  return (
    <View style={[styles.card, isActive && styles.cardActive]}>
      {/* Top row: title + status badge */}
      <View style={styles.topRow}>
        <Text style={styles.title} numberOfLines={1}>
          {booking.location}
        </Text>
        <View style={[styles.badge, getBadgeStyle()]}>
          <Text style={[styles.badgeText, getBadgeTextStyle()]}>
            {getBadgeLabel()}
          </Text>
        </View>
      </View>

      {/* Spot identifier */}
      <Text style={styles.spotLabel}>Spot {booking.spot}</Text>

      {/* Info grid */}
      <View style={styles.infoRow}>
        <View style={styles.infoColumn}>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>📅</Text>
            <Text style={styles.infoText}>{booking.date}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>🕐</Text>
            <Text style={styles.infoText}>{booking.time}</Text>
          </View>
        </View>
        <View style={styles.infoColumn}>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>🚗</Text>
            <Text style={styles.infoText}>{booking.vehicle}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>💰</Text>
            <Text style={styles.infoPrice}>₱{booking.total}</Text>
          </View>
        </View>
      </View>

      {/* Cancel button (active only) */}
      {isActive && (
        <Pressable
          style={({ pressed }) => [
            styles.cancelButton,
            pressed && styles.cancelPressed,
          ]}
          onPress={() => onCancel(booking.id)}
        >
          <Text style={styles.cancelButtonText}>Cancel Booking</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...borders.card,
  },
  cardActive: {
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryMuted,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.labelBold,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  badgeActive: {
    backgroundColor: colors.infoLight,
  },
  badgeDone: {
    backgroundColor: colors.surfaceAlt,
  },
  badgeCancelled: {
    backgroundColor: colors.errorLight,
  },
  badgeText: {
    ...typography.captionBold,
  },
  badgeTextActive: {
    color: colors.primary,
  },
  badgeTextDone: {
    color: colors.textSecondary,
  },
  badgeTextCancelled: {
    color: colors.error,
  },
  spotLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm + 4,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  infoColumn: {
    flex: 1,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  infoIcon: {
    fontSize: 13,
    marginRight: spacing.sm,
  },
  infoText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  infoPrice: {
    ...typography.price,
    color: colors.textPrimary,
  },
  cancelButton: {
    backgroundColor: colors.error,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 4,
    alignItems: 'center',
  },
  cancelPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  cancelButtonText: {
    color: colors.buttonText,
    ...typography.button,
  },
});
