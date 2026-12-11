import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import type { NuevoInstrumento, Instrumento } from '../types';

export const claves = {
  todos: ['instrumentos'] as const,
  detalle: (id: number) => ['instrumentos', id] as const,
};

export function useLista() {
  return useQuery({
    queryKey: claves.todos,
    queryFn: async () => (await api.get<Instrumento[]>('/instrumentos')).data,
  });
}

export function useDetalle(id: number) {
  return useQuery({
    queryKey: claves.detalle(id),
    queryFn: async () => (await api.get<Instrumento>(`/instrumentos/${id}`)).data,
  });
}

export function useCrear() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (nuevo: NuevoInstrumento) => (await api.post<Instrumento>('/instrumentos', nuevo)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: claves.todos, exact: true }),
  });
}
