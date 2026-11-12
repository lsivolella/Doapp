import { DOACAO } from './doacao';

export const SOLICITACAO = {
  tituloMinimo: 3,
  tituloMaximo: 90,
  descricaoMaximo: 500,
  localMaximo: 60,
  fotos: {
    maximo: 1,
    tamanhoMaximoMb: DOACAO.fotos.tamanhoMaximoMb,
    tiposPermitidos: DOACAO.fotos.tiposPermitidos,
  },
} as const;
