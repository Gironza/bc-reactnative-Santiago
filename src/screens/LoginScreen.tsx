// PROVISIONAL (paso 5): se reemplaza en el paso 6 por el formulario RHF + Zod
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAuthStore } from '../stores/authStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';
import type { AuthStackParamList } from '../navigation/types';

type LoginNavProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export function LoginScreen(): React.JSX.Element {
  const navigation = useNavigation<LoginNavProp>();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.button}
        onPress={() => void login({ username: 'emilys', password: 'emilyspass' }).catch(() => {})}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color={COLORS.background} />
        ) : (
          <Text style={styles.buttonText}>Entrar con emilys (prueba)</Text>
        )}
      </Pressable>
      {error && <Text style={styles.error}>{error}</Text>}
      <Pressable onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Ir a Crear cuenta</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: SPACING.base, gap: SPACING.md },
  button: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  buttonText: { color: COLORS.background, fontWeight: TYPOGRAPHY.weight.bold },
  error: { color: COLORS.error, textAlign: 'center' },
  link: { color: COLORS.accent, textAlign: 'center' },
});