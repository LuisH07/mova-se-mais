import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { CLINICA_INFO } from '@/constants/clinica';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  showSlogan?: boolean;
  layout?: 'vertical' | 'horizontal';
}

export function BrandLogo({
  size = 72,
  showWordmark = true,
  showSlogan = true,
  layout = 'vertical',
}: BrandLogoProps) {
  const isHorizontal = layout === 'horizontal';

  return (
    <View style={[styles.container, isHorizontal && styles.horizontal]}>
      <Image
        source={require('../../../assets/splash-icon.png')}
        style={{ width: size, height: size, borderRadius: Math.round(size * 0.22) }}
        resizeMode="contain"
        accessibilityLabel="Logotipo MOVA-SE+"
      />
      {showWordmark ? (
        <View style={[styles.textBlock, !isHorizontal && styles.textCentered]}>
          <Text style={styles.wordmark}>
            MOVA-SE<Text style={styles.plus}>+</Text>
          </Text>
          {showSlogan ? <Text style={styles.slogan}>{CLINICA_INFO.slogan}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  horizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  textBlock: {
    gap: 2,
  },
  textCentered: {
    alignItems: 'center',
  },
  wordmark: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  plus: {
    color: COLORS.accent,
  },
  slogan: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.4,
    borderRadius: RADIUS.sm,
  },
});
