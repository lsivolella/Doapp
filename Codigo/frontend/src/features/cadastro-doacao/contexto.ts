import { createContext } from 'react';

import type { Categoria } from '@/services/categorias';
import type { Doacao } from '@/types/doacao';

import type { EstadoCadastro } from './estado';
import type { FormularioDoacao } from './formulario';

export type CadastroDoacao = {
  estado: EstadoCadastro;
  categorias: Categoria[];
  carregandoCategorias: boolean;
  categoriaEscolhida: Categoria | undefined;
  ehAlimento: boolean;
  edicao: boolean;

  alterar: (campos: Partial<FormularioDoacao>) => void;
  irParaEtapa: (etapa: number) => void;
  voltar: () => void;
  continuar: () => Promise<boolean>;
  salvarRascunho: () => Promise<boolean>;
  adicionarFotos: (arquivos: File[]) => Promise<void>;
  removerFoto: (fotoId: string) => Promise<void>;
  tornarCapa: (fotoId: string) => void;
  publicar: () => Promise<Doacao | null>;
  descartar: () => Promise<boolean>;
};

export const CadastroDoacaoContext = createContext<CadastroDoacao | null>(null);
