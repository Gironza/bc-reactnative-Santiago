import React from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '../stores/authStore';
import { COLORS, SPACING } from '../theme';

export function LogoutButton(): React.JSX.Element {
  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();

  function handlePress(): void {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: () => {
          // El perfil es del usuario que sale: se borra de la caché de TanStack Query
          queryClient.removeQueries({ queryKey: ['profile'] });
          void logout();
        },
      },
    ]);
  }

  return (
    <Pressable
      onPress={handlePress}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel="Cerrar sesión"
      hitSlop={8}
    >
      <Ionicons name="log-out-outline" size={22} color={COLORS.error} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: SPACING.base },
});