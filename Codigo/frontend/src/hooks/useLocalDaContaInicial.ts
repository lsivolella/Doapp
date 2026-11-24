import { useEffect, useRef } from 'react';

import { useAutenticacao } from '@/features/autenticacao/useAutenticacao';
import type { LocalizacaoConta } from '@/types/autenticacao';

/**
 * Preenche bairro e cidade com a localização da conta uma única vez, quando o
 * formulário abre com os dois vazios. No teste de usabilidade, quatro de cinco
 * participantes tentaram avançar com esses campos vazios, mesmo já tendo
 * informado o bairro no cadastro da conta. Depois do preenchimento, a pessoa
 * pode apagar ou trocar à vontade: o hook não preenche de novo.
 */
export function useLocalDaContaInicial(vazio: boolean, preencher: (local: LocalizacaoConta) => void) {
  const local = useAutenticacao().usuario?.localizacao;
  const feito = useRef(false);
  const preencherAtual = useRef(preencher);

  useEffect(() => {
    preencherAtual.current = preencher;
  });

  useEffect(() => {
    if (feito.current || !local) return;
    feito.current = true;
    if (vazio) preencherAtual.current(local);
  }, [local, vazio]);

  return local;
}
