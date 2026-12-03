import React from 'react';
import { Stack } from 'expo-router';
import { COLORS } from '@/constants/theme';

export default function PacientesStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.surface },
        headerTitleStyle: { fontWeight: '700', color: COLORS.text, fontSize: 17 },
        headerShadowVisible: false,
        headerTintColor: COLORS.primary,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Gestão de Pacientes' }} />
      <Stack.Screen name="[id]" options={{ title: 'Prontuário do Paciente' }} />
    </Stack>
  );
}
