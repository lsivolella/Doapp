const HORA = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const DIA_E_MES = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
const DIA_POR_EXTENSO = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

function inicioDoDia(data: Date) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate()).getTime();
}

/** Quantos dias de calendário separam a data de hoje (0 = hoje, 1 = ontem). */
function diasAtras(data: Date, agora: Date) {
  return Math.round((inicioDoDia(agora) - inicioDoDia(data)) / 86_400_000);
}

/** "14:05", para cada mensagem. */
export function hora(dataIso: string) {
  return HORA.format(new Date(dataIso));
}

/** Na lista de conversas: a hora se for hoje, "Ontem", ou dd/mm. */
export function momentoNaLista(dataIso: string, agora = new Date()) {
  const data = new Date(dataIso);
  const dias = diasAtras(data, agora);
  if (dias === 0) return hora(dataIso);
  if (dias === 1) return 'Ontem';
  return DIA_E_MES.format(data);
}

/** Separador de dias dentro da conversa: "Hoje", "Ontem" ou "9 de novembro de 2026". */
export function rotuloDoDia(dataIso: string, agora = new Date()) {
  const data = new Date(dataIso);
  const dias = diasAtras(data, agora);
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Ontem';
  return DIA_POR_EXTENSO.format(data);
}

export function mesmoDia(a: string, b: string) {
  return inicioDoDia(new Date(a)) === inicioDoDia(new Date(b));
}
