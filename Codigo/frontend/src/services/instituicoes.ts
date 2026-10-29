import { api, definirToken } from './api';
export type TipoInstituicao = 'DOADORA' | 'RECEPTORA' | 'AMBAS';
export type Endereco = { logradouro: string; numero: string; complemento: string; bairro: string; cidade: string; estado: string; cep: string };
export type Instituicao = { codigo: number; tipo: TipoInstituicao; responsavel: string; cnpj?: string; endereco: Endereco };
type DadosCadastro = Omit<Instituicao, 'codigo'> & { senha: string };
type RespostaLogin = { token: string; instituicao: Instituicao };
export async function cadastrar(dados: DadosCadastro) { const resposta = await api<RespostaLogin>('/instituicoes', { method: 'POST', body: dados }); definirToken(resposta.token); return resposta.instituicao; }
export async function entrar(codigo: number, senha: string) { const resposta = await api<RespostaLogin>('/auth/login', { method: 'POST', body: { codigo, senha } }); definirToken(resposta.token); return resposta.instituicao; }
export function sair() { definirToken(null); }
export function buscarAtual() { return api<Instituicao>('/instituicoes/me'); }
export function atualizar(dados: Omit<Instituicao, 'codigo'>) { return api<Instituicao>('/instituicoes/me', { method: 'PATCH', body: dados }); }
export function alterarSenha(senhaAtual: string, novaSenha: string) { return api<void>('/instituicoes/me/senha', { method: 'POST', body: { senhaAtual, novaSenha } }); }
export function excluir() { return api<void>('/instituicoes/me', { method: 'DELETE', body: { confirmacao: 'EXCLUIR' } }); }
