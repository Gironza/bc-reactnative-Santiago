// PROVISIONAL (paso 5): se reemplaza en el paso 7
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '../stores/authStore';
import { COLORS, TYPOGRAPHY } from '../theme';

export function ProfileScreen(): React.JSX.Element {
  const user = useAuthStore((s) => s.user);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hola, {user?.firstName ?? 'músico'} 🎸</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background },
  text: { color: COLORS.textPrimary, fontSize: TYPOGRAPHY.size.md },
});