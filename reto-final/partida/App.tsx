import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useFavoritos } from './src/stores/favoritosStore';

// El dev anterior apagó los reintentos "porque molestaban en desarrollo".
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 30, retry: false },
  },
});

export default function App(): React.JSX.Element {
  // Arranque limpio para la demo
  React.useEffect(() => {
    useFavoritos.getState().limpiar();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <RootNavigator />
    </QueryClientProvider>
  );
}
