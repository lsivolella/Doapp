const HORA = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const DIA_E_MES = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
const DIA_POR_EXTENSO = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

function inicioDoDia(data: Date) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate()).getTime();
}

function diasAtras(data: Date, agora: Date) {
  return Math.round((inicioDoDia(agora) - inicioDoDia(data)) / 86_400_000);
}

export function hora(dataIso: string) {
  return HORA.format(new Date(dataIso));
}

export function momentoNaLista(dataIso: string, agora = new Date()) {
  const data = new Date(dataIso);
  const dias = diasAtras(data, agora);
  if (dias === 0) return hora(dataIso);
  if (dias === 1) return 'Ontem';
  return DIA_E_MES.format(data);
}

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
