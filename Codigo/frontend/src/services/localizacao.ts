// Geocodificação com o Nominatim (OpenStreetMap), chamado direto do navegador.
// Política de uso: no máximo 1 requisição por segundo e atribuição ao OpenStreetMap onde o mapa aparece.
// https://operations.osmfoundation.org/policies/nominatim/

const NOMINATIM = 'https://nominatim.openstreetmap.org';

export type BairroCidade = { bairro: string; cidade: string };
export type Coordenadas = { lat: number; lon: number };

type Endereco = Partial<Record<
  'suburb' | 'neighbourhood' | 'quarter' | 'city_district' | 'city' | 'town' | 'village' | 'municipality',
  string
>>;

async function consultar<T>(caminho: string, parametros: Record<string, string>): Promise<T> {
  const url = `${NOMINATIM}${caminho}?${new URLSearchParams({
    format: 'jsonv2',
    'accept-language': 'pt-BR',
    ...parametros,
  })}`;
  const resposta = await fetch(url).catch(() => null);
  if (!resposta?.ok) {
    throw new Error('Não conseguimos consultar o mapa agora.');
  }
  return resposta.json() as Promise<T>;
}

/** Bairro e cidade de um ponto (usado por "Usar minha localização atual"). */
export async function bairroDasCoordenadas({ lat, lon }: Coordenadas): Promise<BairroCidade> {
  const { address = {} } = await consultar<{ address?: Endereco }>('/reverse', {
    lat: String(lat),
    lon: String(lon),
    zoom: '14',
    addressdetails: '1',
  });
  return {
    bairro: address.suburb ?? address.neighbourhood ?? address.quarter ?? address.city_district ?? '',
    cidade: address.city ?? address.town ?? address.village ?? address.municipality ?? '',
  };
}

/** Centro aproximado de um bairro, para o mapa; `null` se não for encontrado. */
export async function coordenadasDoBairro({ bairro, cidade }: BairroCidade): Promise<Coordenadas | null> {
  const resultados = await consultar<{ lat: string; lon: string }[]>('/search', {
    q: `${bairro}, ${cidade}`,
    countrycodes: 'br',
    limit: '1',
  });
  const [primeiro] = resultados;
  return primeiro ? { lat: Number(primeiro.lat), lon: Number(primeiro.lon) } : null;
}
