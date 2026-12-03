import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '@/constants/theme';

export type BadgeTone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'gold';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TONE_MAP: Record<BadgeTone, { bg: string; fg: string }> = {
  primary: { bg: COLORS.primaryLight, fg: COLORS.primaryDark },
  success: { bg: COLORS.successBg, fg: COLORS.success },
  warning: { bg: COLORS.warningBg, fg: COLORS.warning },
  danger: { bg: COLORS.dangerBg, fg: COLORS.danger },
  info: { bg: COLORS.infoBg, fg: COLORS.info },
  neutral: { bg: COLORS.border, fg: COLORS.textSecondary },
  gold: { bg: COLORS.goldLight, fg: COLORS.gold },
};

export function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const palette = TONE_MAP[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
