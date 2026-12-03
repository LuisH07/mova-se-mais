import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'accent' | 'danger' | 'outline' | 'ghost';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: React.ReactNode;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  compact = false,
  style,
  icon,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const containerStyle = [
    styles.base,
    compact && styles.compact,
    styles[variant],
    isDisabled && styles.disabled,
    style,
  ];

  const textStyle = [
    styles.text,
    compact && styles.textCompact,
    (variant === 'outline' || variant === 'ghost' || variant === 'secondary') && styles.textDark,
    variant === 'outline' && styles.textPrimary,
    variant === 'ghost' && styles.textPrimary,
  ];

  const spinnerColor =
    variant === 'outline' || variant === 'ghost' || variant === 'secondary'
      ? COLORS.primary
      : COLORS.white;

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onPress}
      disabled={isDisabled}
      style={containerStyle}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <>
          {icon}
          <Text style={textStyle} numberOfLines={1}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    minHeight: 46,
  },
  compact: {
    paddingVertical: 8,
    paddingHorizontal: SPACING.md,
    minHeight: 36,
    borderRadius: RADIUS.sm,
  },
  primary: {
    backgroundColor: COLORS.primary,
  },
  secondary: {
    backgroundColor: COLORS.primaryLight,
  },
  accent: {
    backgroundColor: COLORS.accent,
  },
  danger: {
    backgroundColor: COLORS.danger,
  },
  outline: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.55,
  },
  text: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  textCompact: {
    fontSize: 13,
  },
  textDark: {
    color: COLORS.primaryDark,
  },
  textPrimary: {
    color: COLORS.primary,
  },
});
