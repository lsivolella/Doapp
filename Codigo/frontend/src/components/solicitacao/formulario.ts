import type { CampoInvalido } from '@/services/api';
import type { Solicitacao, SolicitacaoRequisicao, Urgencia } from '@/services/solicitacoes';

export const LIMITE_TITULO = 90;
export const LIMITE_DESCRICAO = 500;
export const LIMITE_LOCAL = 60;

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

  if (!titulo) erros.titulo = 'Conte em poucas palavras do que você precisa.';
  else if (titulo.length > LIMITE_TITULO) erros.titulo = `Use no máximo ${LIMITE_TITULO} caracteres.`;

  if (formulario.descricao.trim().length > LIMITE_DESCRICAO) {
    erros.descricao = `Use no máximo ${LIMITE_DESCRICAO} caracteres.`;
  }
  if (!formulario.categoriaId) erros.categoriaId = 'Escolha uma categoria para continuar.';
  if (!formulario.urgencia) erros.urgencia = 'Escolha para quando você precisa.';
  if (formulario.bairro.trim().length > LIMITE_LOCAL) erros.bairro = `Use no máximo ${LIMITE_LOCAL} caracteres.`;
  if (formulario.cidade.trim().length > LIMITE_LOCAL) erros.cidade = `Use no máximo ${LIMITE_LOCAL} caracteres.`;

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
