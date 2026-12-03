import React from 'react';
import { Tabs } from 'expo-router';
import {
  CheckSquare,
  ClipboardList,
  Gift,
  Home,
  Settings,
} from 'lucide-react-native';
import { COLORS, ICON_SIZE } from '@/constants/theme';

export default function PacienteTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.surface },
        headerTitleStyle: { fontWeight: '700', color: COLORS.text, fontSize: 17 },
        headerShadowVisible: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          headerTitle: 'MOVA-SE+ • Paciente',
          tabBarIcon: ({ color }) => <Home size={ICON_SIZE.md} color={color} />,
        }}
      />
      <Tabs.Screen
        name="atividades"
        options={{
          title: 'Atividades',
          headerTitle: 'Exercícios, Metas e Extrato',
          tabBarIcon: ({ color }) => <CheckSquare size={ICON_SIZE.md} color={color} />,
        }}
      />
      <Tabs.Screen
        name="recompensas"
        options={{
          title: 'Recompensas',
          headerTitle: 'Catálogo de Recompensas',
          tabBarIcon: ({ color }) => <Gift size={ICON_SIZE.md} color={color} />,
        }}
      />
      <Tabs.Screen
        name="acompanhamento"
        options={{
          title: 'Clínica',
          headerTitle: 'Acompanhamento e Comunidade',
          tabBarIcon: ({ color }) => <ClipboardList size={ICON_SIZE.md} color={color} />,
        }}
      />
      <Tabs.Screen
        name="config"
        options={{
          title: 'Ajustes',
          headerTitle: 'Configurações',
          tabBarIcon: ({ color }) => <Settings size={ICON_SIZE.md} color={color} />,
        }}
      />
    </Tabs>
  );
}
