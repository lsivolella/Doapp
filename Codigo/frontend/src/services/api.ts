const BASE_URL = import.meta.env.VITE_API_URL ?? '';

export type CampoInvalido = { campo: string; mensagem: string };

export class ApiError extends Error {
  readonly status: number;
  readonly campos: CampoInvalido[];
  constructor(status: number, mensagem: string, campos: CampoInvalido[] = []) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
    this.campos = campos;
  }
  erroDoCampo(campo: string) { return this.campos.find((c) => c.campo === campo)?.mensagem; }
}

let token: string | null = null;
let sessaoExpirada: (() => void) | null = null;

export function definirToken(novoToken: string | null) {
  token = novoToken;
  if (novoToken) localStorage.setItem('doapp-token', novoToken);
  else localStorage.removeItem('doapp-token');
}

export function aoExpirarSessao(callback: () => void) {
  sessaoExpirada = callback;
  return () => {
    if (sessaoExpirada === callback) sessaoExpirada = null;
  };
}

type Opcoes = Omit<RequestInit, 'body'> & { body?: unknown };

export async function api<T>(caminho: string, { body, headers, ...opcoes }: Opcoes = {}): Promise<T> {
  const ehJson = body !== undefined && !(body instanceof FormData);
  let resposta: Response;
  try {
    resposta = await fetch(`${BASE_URL}/api${caminho}`, {
      ...opcoes,
      headers: {
        ...(ehJson && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers,
      },
      body: ehJson ? JSON.stringify(body) : (body as FormData | undefined),
    });
  } catch {
    throw new ApiError(0, 'Não foi possível conectar. Confira sua internet e tente de novo.');
  }
  if (resposta.status === 204) return undefined as T;
  const dados = await resposta.json().catch(() => null);
  if (resposta.status === 401 && token) sessaoExpirada?.();
  if (!resposta.ok) {
    throw new ApiError(
      resposta.status,
      dados?.mensagem ?? 'Algo deu errado. Tente de novo em instantes.',
      dados?.campos ?? [],
    );
  }
  return dados as T;
}
