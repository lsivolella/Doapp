export type LocalizacaoConta = { bairro: string; cidade: string; uf: string | null };

export type TipoConta = 'PESSOA_FISICA' | 'INSTITUICAO';

export const TIPOS_CONTA: { value: TipoConta; label: string }[] = [
  { value: 'PESSOA_FISICA', label: 'Pessoa física' },
  { value: 'INSTITUICAO', label: 'Instituição' },
];

export type TipoInstituicao = 'DOADORA' | 'RECEPTORA' | 'AMBAS';

export const TIPOS_INSTITUICAO: { value: TipoInstituicao; label: string }[] = [
  { value: 'RECEPTORA', label: 'Recebe doações' },
  { value: 'DOADORA', label: 'Faz doações' },
  { value: 'AMBAS', label: 'Recebe e faz doações' },
];

export type VerificacaoCnpj = 'VERIFICADO' | 'PENDENTE' | 'NAO_ATIVO';

export type Usuario = {
  id: string;
  tipo: TipoConta;
  nome: string;
  email: string;
  telefone: string;
  localizacao: LocalizacaoConta;
  instituicao?: {
    tipoInstituicao: TipoInstituicao;
    responsavel: string;
    cnpj: string | null;
    razaoSocial?: string | null;
    verificacao?: VerificacaoCnpj | null;
    verificadoEm?: string | null;
  } | null;
};

export type Sessao = {
  token: string;
  expiraEm: string;
  usuario: Usuario;
};

export type DadosCadastro = {
  tipo: TipoConta;
  nome: string;
  email: string;
  telefone: string;
  bairro: string;
  cidade: string;
  uf: string;
  senha: string;
  tipoInstituicao?: TipoInstituicao;
  responsavel?: string;
  cnpj?: string;
};

export type DadosLogin = {
  email: string;
  senha: string;
  manterConectado: boolean;
};
