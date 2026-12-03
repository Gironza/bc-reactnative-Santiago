// PROVISIONAL (paso 5): se reemplaza en el paso 6
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../theme';

export function RegisterScreen(): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Registro — próximamente</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { color: COLORS.textSecondary },
});