const FORMATO_DATA = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const FORMATO_HORA = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

const MINUTO = 60 * 1000;
const HORA = 60 * MINUTO;

function comoData(data: Date | string) {
  return typeof data === 'string' ? new Date(data) : data;
}

export function formatarData(data: Date | string) {
  return FORMATO_DATA.format(comoData(data));
}

export function somarDias(data: Date, dias: number) {
  const resultado = new Date(data);
  resultado.setDate(resultado.getDate() + dias);
  return resultado;
}

function mesmoDia(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function tempoDesde(data: Date | string, agora = new Date()) {
  const momento = comoData(data);
  const passado = agora.getTime() - momento.getTime();

  if (passado < MINUTO) return 'agora';
  if (passado < HORA) return `há ${Math.floor(passado / MINUTO)} min`;
  if (mesmoDia(momento, agora)) return `há ${Math.floor(passado / HORA)} h`;
  if (mesmoDia(momento, somarDias(agora, -1))) return `ontem às ${FORMATO_HORA.format(momento)}`;
  return `em ${formatarData(momento)}`;
}
