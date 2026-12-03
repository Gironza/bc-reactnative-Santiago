import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { FormField } from '../components/FormField';
import { loginSchema } from '../schema/authSchema';
import type { LoginFormData, LoginFormInput } from '../schema/authSchema';
import { useAuthStore } from '../stores/authStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props): React.JSX.Element {
  const login = useAuthStore((s) => s.login);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  // Si venimos del registro, se muestra el aviso de cuenta creada
  const registeredUsername = route.params?.registeredUsername;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInput, unknown, LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  // Al entrar a la pantalla no debe quedar un error viejo del store
  useEffect(() => {
    clearError();
  }, [clearError]);

  async function onSubmit(data: LoginFormData): Promise<void> {
    try {
      await login(data);
      // Éxito: isAuthenticated = true → RootNavigator cambia a las tabs solo
    } catch {
      // El mensaje ya quedó en `error` del store; los campos se conservan
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Ionicons name="musical-notes" size={48} color={COLORS.accent} />
          <Text style={styles.title}>Casa Musical</Text>
          <Text style={styles.subtitle}>Inicia sesión para ver el catálogo</Text>
        </View>

        {registeredUsername && (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Cuenta "{registeredUsername}" creada (demo). dummyjson no guarda usuarios nuevos:
              entra con el usuario de prueba.
            </Text>
          </View>
        )}

        <FormField
          control={control}
          name="username"
          label="Usuario"
          required
          errorMessage={errors.username?.message}
          placeholder="emilys"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
          editable={!isSubmitting}
        />

        <FormField
          control={control}
          name="password"
          label="Contraseña"
          required
          errorMessage={errors.password?.message}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
          editable={!isSubmitting}
          returnKeyType="go"
          onSubmitEditing={handleSubmit(onSubmit)}
        />

        {error && <Text style={styles.submitError}>{error}</Text>}

        <Pressable
          style={[styles.button, isSubmitting && styles.buttonDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          accessibilityRole="button"
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={COLORS.background} />
          ) : (
            <Text style={styles.buttonText}>Iniciar sesión</Text>
          )}
        </Pressable>

        <Text style={styles.hint}>Usuario de prueba: emilys / emilyspass</Text>

        <Pressable
          style={styles.linkButton}
          onPress={() => navigation.navigate('Register')}
          disabled={isSubmitting}
          accessibilityRole="button"
        >
          <Text style={styles.linkText}>
            ¿No tienes cuenta? <Text style={styles.linkStrong}>Crear cuenta</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.base,
    gap: SPACING.md,
  },
  header: { alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.lg },
  title: {
    fontSize: TYPOGRAPHY.size.xl,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textPrimary,
  },
  subtitle: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  notice: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  noticeText: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.success },
  submitError: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.error, textAlign: 'center' },
  button: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: {
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.background,
  },
  hint: { fontSize: TYPOGRAPHY.size.xs, color: COLORS.textMuted, textAlign: 'center' },
  linkButton: { alignItems: 'center', paddingVertical: SPACING.sm },
  linkText: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  linkStrong: { color: COLORS.accent, fontWeight: TYPOGRAPHY.weight.semibold },
});