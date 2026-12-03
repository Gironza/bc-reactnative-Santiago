import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';

import { useProfile } from '../hooks/useProfile';
import { getErrorMessage } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { useFavoritesStore } from '../stores/favoritesStore';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../theme';

// Dato de dominio fijo (no viene de la API)
const CUSTOMER_LEVEL = 'Músico Plata';

function formatTime(date: Date): string {
  return date.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
}

interface InfoRowProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
}

function InfoRow({ icon, label, value }: InfoRowProps): React.JSX.Element {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={COLORS.accent} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export function ProfileScreen(): React.JSX.Element {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const favoritesCount = useFavoritesStore((s) => s.ids.length);
  const queryClient = useQueryClient();

  const { data, isPending, isError, error, refetch, isRefetching } = useProfile();

  function handleLogout(): void {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Salir',
        style: 'destructive',
        onPress: () => {
          queryClient.removeQueries({ queryKey: ['profile'] });
          void logout();
        },
      },
    ]);
  }

  // ─── Cargando por primera vez ───
  if (isPending) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.muted}>Cargando tu perfil…</Text>
      </View>
    );
  }

  // ─── Error (si el refresh falló, el store ya cerró sesión y ni se ve esto) ───
  if (isError) {
    return (
      <View style={styles.centered}>
        <Ionicons name="cloud-offline-outline" size={40} color={COLORS.error} />
        <Text style={styles.errorText}>No se pudo cargar el perfil. {getErrorMessage(error)}</Text>
        <Pressable style={styles.retryButton} onPress={() => void refetch()}>
          <Text style={styles.retryText}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  const { profile, tokenExpiresAt } = data;
  const fullName = `${profile.firstName} ${profile.lastName}`;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={() => void refetch()}
          tintColor={COLORS.accent}
          colors={[COLORS.accent]}
        />
      }
    >
      {/* ─── Cabecera ─── */}
      <View style={styles.header}>
        {profile.image ? (
          <Image source={{ uri: profile.image }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Ionicons name="person" size={40} color={COLORS.textSecondary} />
          </View>
        )}
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.username}>@{profile.username}</Text>
        <View style={styles.levelBadge}>
          <Ionicons name="musical-notes" size={14} color={COLORS.background} />
          <Text style={styles.levelText}>{CUSTOMER_LEVEL}</Text>
        </View>
      </View>

      {/* ─── Datos personales (/auth/me) ─── */}
      <Text style={styles.sectionTitle}>Datos personales</Text>
      <View style={styles.card}>
        <InfoRow icon="mail-outline" label="Correo" value={profile.email} />
        <InfoRow icon="call-outline" label="Teléfono" value={profile.phone} />
        <InfoRow icon="calendar-outline" label="Edad" value={`${profile.age} años`} />
      </View>

      {/* ─── Datos del dominio ─── */}
      <Text style={styles.sectionTitle}>Mi cuenta Casa Musical</Text>
      <View style={styles.card}>
        <InfoRow icon="ribbon-outline" label="Nivel de cliente" value={CUSTOMER_LEVEL} />
        <InfoRow
          icon="heart-outline"
          label="Instrumentos favoritos"
          value={String(favoritesCount)}
        />
      </View>

      {/* ─── Sesión ─── */}
      <Text style={styles.sectionTitle}>Sesión</Text>
      <View style={styles.card}>
        <InfoRow icon="person-circle-outline" label="ID de usuario" value={String(user?.id ?? profile.id)} />
        <InfoRow
          icon="time-outline"
          label="Token vence a las"
          value={tokenExpiresAt ? formatTime(tokenExpiresAt) : '—'}
        />
        <InfoRow icon="lock-closed-outline" label="Tokens guardados en" value="SecureStore" />
      </View>

      <Pressable style={styles.logoutButton} onPress={handleLogout} accessibilityRole="button">
        <Ionicons name="log-out-outline" size={18} color={COLORS.error} />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.base, gap: SPACING.md, paddingBottom: SPACING.xxl },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    padding: SPACING.base,
    backgroundColor: COLORS.background,
  },
  muted: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  errorText: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.error, textAlign: 'center' },
  retryButton: {
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  retryText: { color: COLORS.accent, fontWeight: TYPOGRAPHY.weight.semibold },
  header: { alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.sm },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  name: {
    fontSize: TYPOGRAPHY.size.lg,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  username: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginTop: SPACING.xs,
  },
  levelText: {
    fontSize: TYPOGRAPHY.size.xs,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.background,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.size.md,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.textPrimary,
    marginTop: SPACING.sm,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.base,
    gap: SPACING.md,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  infoLabel: { fontSize: TYPOGRAPHY.size.sm, color: COLORS.textSecondary },
  infoValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: TYPOGRAPHY.size.sm,
    fontWeight: TYPOGRAPHY.weight.semibold,
    color: COLORS.textPrimary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    marginTop: SPACING.lg,
  },
  logoutText: {
    fontSize: TYPOGRAPHY.size.base,
    fontWeight: TYPOGRAPHY.weight.bold,
    color: COLORS.error,
  },
});