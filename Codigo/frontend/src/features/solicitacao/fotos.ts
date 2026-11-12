import { enviarFotoSolicitacao, removerFotoSolicitacao } from '@/services/solicitacoes';

import type { FotoFormulario } from './formulario';

export async function sincronizarFoto(solicitacaoId: string, anterior: FotoFormulario | null, atual: FotoFormulario | null) {
  if (anterior?.id && anterior.id !== atual?.id) {
    await removerFotoSolicitacao(solicitacaoId, anterior.id);
  }
  if (atual?.arquivo) {
    await enviarFotoSolicitacao(solicitacaoId, atual.arquivo);
  }
}
