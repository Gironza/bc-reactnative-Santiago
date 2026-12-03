import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { FormField } from '../components/FormField';
import { registerSchema } from '../schema/authSchema';
import type { RegisterFormData, RegisterFormInput } from '../schema/authSchema';
import { useAuthStore } from '../stores/authStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props): React.JSX.Element {
  const register = useAuthStore((s) => s.register);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput, unknown, RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', email: '', password: '', confirmPassword: '' },
  });

  useEffect(() => {
    clearError();
  }, [clearError]);

  async function onSubmit(data: RegisterFormData): Promise<void> {
    try {
      // confirmPassword solo sirve para validar: no se envía al servidor
      const created = await register({
        username: data.username,
        email: data.email,
        password: data.password,
      });
      // React Navigation 7: popTo vuelve a la pantalla Login existente con params
      navigation.popTo('Login', { registeredUsername: created.username });
    } catch {
      // El mensaje ya quedó en `error` del store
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
        <Text style={styles.subtitle}>
          Crea tu cuenta de cliente de Casa Musical.
        </Text>

        <FormField
          control={control}
          name="username"
          label="Usuario"
          required
          errorMessage={errors.username?.message}
          placeholder="santi_guitarra"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSubmitting}
        />

        <FormField
          control={control}
          name="email"
          label="Correo"
          required
          errorMessage={errors.email?.message}
          placeholder="tucorreo@ejemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          editable={!isSubmitting}
        />

        <FormField
          control={control}
          name="password"
          label="Contraseña"
          required
          errorMessage={errors.password?.message}
          placeholder="Mínimo 6 caracteres"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="newPassword"
          editable={!isSubmitting}
        />

        <FormField
          control={control}
          name="confirmPassword"
          label="Confirmar contraseña"
          required
          errorMessage={errors.confirmPassword?.message}
          placeholder="Repite la contraseña"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="newPassword"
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
            <Text style={styles.buttonText}>Crear cuenta</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.linkButton}
          onPress={() => navigation.goBack()}
          disabled={isSubmitting}
          accessibilityRole="button"
        >
          <Text style={styles.linkText}>
            ¿Ya tienes cuenta? <Text style={styles.linkStrong}>Inicia sesión</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.base, gap: SPACING.md, paddingBottom: SPACING.xxl },
  subtitle: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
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
  linkButton: { alignItems: 'center', paddingVertical: SPACING.sm },
  linkText: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  linkStrong: { color: COLORS.accent, fontWeight: TYPOGRAPHY.weight.semibold },
});