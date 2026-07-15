import { Text, Pressable, StyleSheet } from 'react-native';
import { colors, spacing, typography, radius } from '../constants/theme';

export default function OutlineButton({ title, onPress, disabled }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
    >
      <Text style={[styles.text, disabled && styles.textDisabled]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'transparent',
    borderRadius: radius.md,
    paddingVertical: spacing.md - 2,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1.5,
    borderColor: colors.secondary,
  },
  pressed: {
    backgroundColor: colors.secondaryMuted,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    borderColor: colors.border,
  },
  text: {
    color: colors.secondary,
    ...typography.button,
  },
  textDisabled: {
    color: colors.textTertiary,
  },
});
