import React from 'react';
import { Tabs } from 'expo-router';
import {
  Calendar,
  Gift,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react-native';
import { COLORS, ICON_SIZE } from '@/constants/theme';

export default function ClinicaTabsLayout() {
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
          title: 'Painel',
          headerTitle: 'MOVA-SE+ • ERP Clínico',
          tabBarIcon: ({ color }) => <LayoutDashboard size={ICON_SIZE.md} color={color} />,
        }}
      />
      <Tabs.Screen
        name="pacientes"
        options={{
          title: 'Pacientes',
          headerShown: false,
          tabBarIcon: ({ color }) => <Users size={ICON_SIZE.md} color={color} />,
        }}
      />
      <Tabs.Screen
        name="agenda"
        options={{
          title: 'Agenda',
          headerTitle: 'Agenda e Atendimentos',
          tabBarIcon: ({ color }) => <Calendar size={ICON_SIZE.md} color={color} />,
        }}
      />
      <Tabs.Screen
        name="catalogo"
        options={{
          title: 'Catálogo',
          headerTitle: 'Recompensas, Entregas e Comunidade',
          tabBarIcon: ({ color }) => <Gift size={ICON_SIZE.md} color={color} />,
        }}
      />
      <Tabs.Screen
        name="config"
        options={{
          title: 'Ajustes',
          headerTitle: 'Configurações da Clínica',
          tabBarIcon: ({ color }) => <Settings size={ICON_SIZE.md} color={color} />,
        }}
      />
    </Tabs>
  );
}
