import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { colors, spacing, typography, radius, borders } from '../constants/theme';

export default function ParkingCard({ spot, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
    >
      <Image source={{ uri: spot.image }} style={styles.image} />
      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={1}>
          {spot.name}
        </Text>
        <Text style={styles.address} numberOfLines={1}>
          {spot.address}
        </Text>
        <View style={styles.bottomRow}>
          <Text style={styles.price}>${spot.price}/hr</Text>
          <View
            style={[
              styles.slotsBadge,
              spot.availableSlots <= 3 && styles.slotsBadgeLow,
            ]}
          >
            <Text
              style={[
                styles.slotsText,
                spot.availableSlots <= 3 && styles.slotsTextLow,
              ]}
            >
              {spot.availableSlots} slots
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    overflow: 'hidden',
    ...borders.card,
  },
  cardPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primaryBorder,
  },
  image: {
    width: 100,
    height: 100,
    backgroundColor: colors.surfaceAlt,
  },
  details: {
    flex: 1,
    padding: spacing.md - 4,
    justifyContent: 'space-between',
  },
  name: {
    ...typography.labelBold,
    color: colors.textPrimary,
  },
  address: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  price: {
    ...typography.price,
    color: colors.textPrimary,
  },
  slotsBadge: {
    backgroundColor: colors.successLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  slotsBadgeLow: {
    backgroundColor: colors.errorLight,
  },
  slotsText: {
    ...typography.captionBold,
    color: colors.success,
  },
  slotsTextLow: {
    color: colors.error,
  },
});
