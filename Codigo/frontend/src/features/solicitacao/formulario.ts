import { SOLICITACAO } from '@/config/solicitacao';
import type { CampoInvalido } from '@/services/api';
import type { Solicitacao, SolicitacaoRequisicao, Urgencia } from '@/types/solicitacao';

const { tituloMinimo, tituloMaximo, descricaoMaximo, localMaximo } = SOLICITACAO;

/** Estado do formulário de pedido, como vem dos inputs. */
export type Formulario = {
  titulo: string;
  descricao: string;
  categoriaId: string;
  urgencia: Urgencia | null;
  bairro: string;
  cidade: string;
};

export type CampoFormulario = keyof Formulario;

export type Erros = Partial<Record<CampoFormulario, string>>;

export type AlterarCampo = <C extends CampoFormulario>(campo: C, valor: Formulario[C]) => void;

export const FORMULARIO_VAZIO: Formulario = {
  titulo: '',
  descricao: '',
  categoriaId: '',
  urgencia: null,
  bairro: '',
  cidade: '',
};

/** Campos conferidos em cada etapa do assistente; a última só revisa. */
const CAMPOS_POR_ETAPA: CampoFormulario[][] = [['titulo', 'descricao'], ['categoriaId', 'urgencia', 'bairro', 'cidade'], []];

/** Nome do campo na API (formato dos erros padronizados) para o campo do formulário. */
const CAMPOS_DA_API: Record<string, CampoFormulario> = {
  titulo: 'titulo',
  descricao: 'descricao',
  categoriaId: 'categoriaId',
  urgencia: 'urgencia',
  'localizacao.bairro': 'bairro',
  'localizacao.cidade': 'cidade',
};

export function formularioDe(solicitacao: Solicitacao): Formulario {
  return {
    titulo: solicitacao.titulo,
    descricao: solicitacao.descricao ?? '',
    categoriaId: solicitacao.categoria?.id ?? '',
    urgencia: solicitacao.urgencia,
    bairro: solicitacao.localizacao?.bairro ?? '',
    cidade: solicitacao.localizacao?.cidade ?? '',
  };
}

/** Mesmas regras do back-end: só título, categoria e urgência são obrigatórios. */
export function validar(formulario: Formulario): Erros {
  const erros: Erros = {};
  const titulo = formulario.titulo.trim();

  if (titulo.length < tituloMinimo) erros.titulo = `Conte do que você precisa com pelo menos ${tituloMinimo} letras.`;
  else if (titulo.length > tituloMaximo) erros.titulo = `O título pode ter até ${tituloMaximo} caracteres.`;

  if (formulario.descricao.trim().length > descricaoMaximo) {
    erros.descricao = `A descrição pode ter até ${descricaoMaximo} caracteres.`;
  }
  if (!formulario.categoriaId) erros.categoriaId = 'Escolha uma categoria da lista.';
  if (!formulario.urgencia) erros.urgencia = 'Escolha para quando você precisa.';
  if (formulario.bairro.trim().length > localMaximo) erros.bairro = `O bairro pode ter até ${localMaximo} caracteres.`;
  if (formulario.cidade.trim().length > localMaximo) erros.cidade = `A cidade pode ter até ${localMaximo} caracteres.`;

  return erros;
}

export function temErros(erros: Erros) {
  return Object.values(erros).some(Boolean);
}

export function errosDaEtapa(erros: Erros, etapa: number): Erros {
  const campos = CAMPOS_POR_ETAPA[etapa] ?? [];
  return Object.fromEntries(campos.filter((campo) => erros[campo]).map((campo) => [campo, erros[campo]])) as Erros;
}

/** Primeira etapa com algum erro, para levar a pessoa direto até ele. */
export function etapaDoPrimeiroErro(erros: Erros, padrao: number) {
  const etapa = CAMPOS_POR_ETAPA.findIndex((campos) => campos.some((campo) => erros[campo]));
  return etapa < 0 ? padrao : etapa;
}

/** Erros de validação devolvidos pela API, nos campos do formulário. */
export function errosDaApi(campos: CampoInvalido[]): Erros {
  const erros: Erros = {};
  for (const { campo, mensagem } of campos) {
    const doFormulario = CAMPOS_DA_API[campo];
    if (doFormulario && !erros[doFormulario]) erros[doFormulario] = mensagem;
  }
  return erros;
}

export function paraRequisicao(formulario: Formulario): SolicitacaoRequisicao {
  const bairro = formulario.bairro.trim();
  const cidade = formulario.cidade.trim();
  return {
    titulo: formulario.titulo.trim(),
    descricao: formulario.descricao.trim() || null,
    categoriaId: formulario.categoriaId || null,
    urgencia: formulario.urgencia,
    localizacao: bairro || cidade ? { bairro, cidade } : null,
  };
}
