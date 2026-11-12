import type { Perfil } from '@/types/perfil';

import { api } from './api';

export function buscarPerfil() {
  return api<Perfil>('/perfil');
}
