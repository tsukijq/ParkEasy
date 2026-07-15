import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../constants/theme';

/**
 * SpotButton — flat, monochrome car icon with status-based coloring.
 * Uses Ionicons for a clean, consistent icon style.
 */

const STATUS_CONFIG = {
  standard: { iconColor: colors.secondary, bg: colors.surface, border: colors.border, badge: null },
  compact: { iconColor: colors.secondary, bg: colors.surface, border: colors.border, badge: null },
  ev: { iconColor: colors.primary, bg: colors.surface, border: colors.primaryBorder, badge: 'flash-outline' },
  disabled: { iconColor: colors.primary, bg: colors.surface, border: colors.primaryBorder, badge: 'accessibility-outline' },
  taken: { iconColor: colors.error, bg: colors.errorLight, border: colors.errorLight, badge: null },
};

export default function SpotButton({ code, status, isSelected, onPress }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.standard;
  const isTaken = status === 'taken';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: config.bg, borderColor: config.border },
        isSelected && styles.buttonSelected,
        isTaken && styles.buttonTaken,
        pressed && !isTaken && styles.buttonPressed,
      ]}
      onPress={isTaken ? undefined : onPress}
      disabled={isTaken}
    >
      {/* Car icon */}
      <Ionicons name="car-outline" size={18} color={config.iconColor} />

      {/* Badge icon (EV bolt / Accessible) */}
      {config.badge && (
        <View style={styles.badge}>
          <Ionicons name={config.badge} size={9} color={config.iconColor} />
        </View>
      )}

      {/* Spot code */}
      <Text style={[styles.code, { color: isTaken ? colors.error : colors.textPrimary }]}>
        {code}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 72,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: spacing.xs,
    position: 'relative',
  },
  buttonSelected: {
    borderColor: colors.primary,
    borderWidth: 1.5,
    backgroundColor: colors.primaryMuted,
  },
  buttonTaken: {
    opacity: 0.5,
  },
  buttonPressed: {
    backgroundColor: colors.primaryMuted,
    transform: [{ scale: 0.96 }],
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
  },
  code: {
    ...typography.captionBold,
    marginTop: 2,
  },
});
