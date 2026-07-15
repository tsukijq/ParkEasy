import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography, radius } from '../constants/theme';

/**
 * StatusChip — used as a legend key (dot + label) to indicate spot types.
 * Not a selectable filter — purely informational.
 */

const CHIP_COLORS = {
  standard: colors.secondary,
  compact: colors.secondary,
  ev: colors.primary,
  disabled: colors.primary,
  taken: colors.error,
};

export default function StatusChip({ label, status }) {
  const dotColor = CHIP_COLORS[status] || colors.secondary;

  return (
    <View style={styles.chip}>
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
    marginBottom: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
