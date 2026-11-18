const BRASILAPI = 'https://brasilapi.com.br/api';

export function digitosCnpj(valor: string) {
  return valor.replace(/\D/g, '').slice(0, 14);
}

export function formatarCnpj(valor: string) {
  const d = digitosCnpj(valor);
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}

function digito(base: string) {
  let peso = base.length - 7;
  let soma = 0;
  for (const caractere of base) {
    soma += Number(caractere) * peso;
    peso = peso === 2 ? 9 : peso - 1;
  }
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function cnpjValido(valor: string) {
  const d = digitosCnpj(valor);
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  return digito(d.slice(0, 12)) === Number(d[12]) && digito(d.slice(0, 13)) === Number(d[13]);
}

export const CNPJ_INVALIDO = 'Confira o CNPJ: os números não formam um CNPJ válido.';

export type ConsultaCnpj =
  | { tipo: 'encontrado'; razaoSocial: string; ativa: boolean }
  | { tipo: 'nao-encontrado' }
  | { tipo: 'indisponivel' };

export async function consultarCnpj(cnpj: string, sinal?: AbortSignal): Promise<ConsultaCnpj> {
  const resposta = await fetch(`${BRASILAPI}/cnpj/v1/${digitosCnpj(cnpj)}`, { signal: sinal }).catch((erro) => {
    if (erro instanceof DOMException && erro.name === 'AbortError') throw erro;
    return null;
  });
  if (!resposta) return { tipo: 'indisponivel' };
  if (resposta.status === 404 || resposta.status === 400) return { tipo: 'nao-encontrado' };
  if (!resposta.ok) return { tipo: 'indisponivel' };
  const dados = (await resposta.json()) as { razao_social?: string; situacao_cadastral?: number };
  return { tipo: 'encontrado', razaoSocial: dados.razao_social ?? '', ativa: dados.situacao_cadastral === 2 };
}
