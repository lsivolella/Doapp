import { DOACAO } from '@/config/doacao';

import type { CampoFormulario, Erros, FormularioDoacao } from './formulario';

export const ETAPAS = ['Fotos', 'Detalhes', 'Entrega', 'Revisar'] as const;

export const TOTAL_ETAPAS = ETAPAS.length;

const ETAPA_DO_CAMPO: Record<CampoFormulario, number> = {
  fotos: 1,
  titulo: 2,
  descricao: 2,
  categoriaId: 2,
  tags: 2,
  validade: 2,
  naoPerecivel: 2,
  condicao: 2,
  formasEntrega: 3,
  bairro: 3,
  cidade: 3,
};

export function etapaDoCampo(campo: CampoFormulario) {
  return ETAPA_DO_CAMPO[campo];
}

const ROTULOS: Record<CampoFormulario, string> = {
  fotos: 'Fotos',
  titulo: 'Nome do item',
  categoriaId: 'Categoria',
  validade: 'Data de validade',
  naoPerecivel: 'Não perecível',
  condicao: 'Condição',
  descricao: 'Descrição',
  tags: 'Tags',
  bairro: 'Bairro',
  cidade: 'Cidade',
  formasEntrega: 'Tipo de entrega',
};

export function camposPendentes(erros: Erros, etapa: number): string[] {
  return (Object.keys(ROTULOS) as CampoFormulario[])
    .filter((campo) => erros[campo] && ETAPA_DO_CAMPO[campo] === etapa)
    .map((campo) => ROTULOS[campo]);
}

type Contexto = {
  ehAlimento: boolean;
  hoje: string;
  /**
   * A foto só é exigida na publicação. No teste de usabilidade, quem não achava
   * a foto no computador ficava preso na primeira etapa e desistia; agora dá
   * para preencher o resto e voltar às fotos antes de publicar.
   */
  publicando?: boolean;
};

export const FALTA_FOTO = 'Adicione pelo menos uma foto do item para publicar.';

export function validarEtapa(etapa: number, f: FormularioDoacao, { ehAlimento, hoje, publicando = false }: Contexto): Erros {
  const erros: Erros = {};
  const tamanho = (valor: string) => valor.trim().length;

  if (etapa === 1) {
    if (publicando && f.fotos.length < DOACAO.fotos.minimo) {
      erros.fotos = FALTA_FOTO;
    } else if (f.fotos.length > DOACAO.fotos.maximo) {
      erros.fotos = `Use no máximo ${DOACAO.fotos.maximo} fotos.`;
    }
  }

  if (etapa === 2) {
    if (tamanho(f.titulo) < DOACAO.tituloMinimo) {
      erros.titulo = `Dê um nome ao item com pelo menos ${DOACAO.tituloMinimo} letras.`;
    } else if (tamanho(f.titulo) > DOACAO.tituloMaximo) {
      erros.titulo = `O nome pode ter até ${DOACAO.tituloMaximo} caracteres.`;
    }
    if (!f.categoriaId) {
      erros.categoriaId = 'Escolha uma categoria.';
    }
    if (f.tags.length > DOACAO.tagsMaximo) {
      erros.tags = `Use no máximo ${DOACAO.tagsMaximo} tags.`;
    }
    if (ehAlimento && !f.naoPerecivel) {
      if (!f.validade) {
        erros.validade = 'Informe a validade ou marque como não perecível.';
      } else if (f.validade < hoje) {
        erros.validade = 'A validade precisa ser hoje ou uma data futura.';
      }
    }
    if (!f.condicao) {
      erros.condicao = 'Conte em que estado o item está.';
    }
    if (tamanho(f.descricao) === 0) {
      erros.descricao = 'Conte um pouco sobre o item.';
    } else if (tamanho(f.descricao) > DOACAO.descricaoMaximo) {
      erros.descricao = `A descrição pode ter até ${DOACAO.descricaoMaximo} caracteres.`;
    }
  }

  if (etapa === 3) {
    if (tamanho(f.bairro) < DOACAO.localMinimo || tamanho(f.bairro) > DOACAO.localMaximo) {
      erros.bairro = 'Informe o bairro.';
    }
    if (tamanho(f.cidade) < DOACAO.localMinimo || tamanho(f.cidade) > DOACAO.localMaximo) {
      erros.cidade = 'Informe a cidade.';
    }
    if (f.formasEntrega.length === 0) {
      erros.formasEntrega = 'Escolha pelo menos uma forma de entrega.';
    }
  }

  return erros;
}

export function primeiraEtapaComErro(f: FormularioDoacao, contexto: Contexto) {
  for (let etapa = 1; etapa < TOTAL_ETAPAS; etapa++) {
    const erros = validarEtapa(etapa, f, { ...contexto, publicando: true });
    if (Object.keys(erros).length > 0) return { etapa, erros };
  }
  return null;
}

export function hojeLocal(agora = new Date()) {
  const doisDigitos = (n: number) => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
}
