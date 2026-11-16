const BRASILAPI = 'https://brasilapi.com.br/api';

export type EnderecoCep = { bairro: string; cidade: string; uf: string };

export type BuscaCep =
  | { tipo: 'encontrado'; endereco: EnderecoCep }
  | { tipo: 'nao-encontrado' }
  | { tipo: 'indisponivel' };

export function digitosCep(valor: string) {
  return valor.replace(/\D/g, '').slice(0, 8);
}

export function formatarCep(valor: string) {
  const digitos = digitosCep(valor);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}

export async function buscarCep(cep: string, sinal?: AbortSignal): Promise<BuscaCep> {
  const resposta = await fetch(`${BRASILAPI}/cep/v2/${digitosCep(cep)}`, { signal: sinal }).catch((erro) => {
    if (erro instanceof DOMException && erro.name === 'AbortError') throw erro;
    return null;
  });
  if (!resposta) return { tipo: 'indisponivel' };
  if (resposta.status === 404 || resposta.status === 400) return { tipo: 'nao-encontrado' };
  if (!resposta.ok) return { tipo: 'indisponivel' };
  const dados = (await resposta.json()) as { neighborhood?: string; city?: string; state?: string };
  return {
    tipo: 'encontrado',
    endereco: { bairro: dados.neighborhood?.trim() ?? '', cidade: dados.city?.trim() ?? '', uf: dados.state?.trim() ?? '' },
  };
}
