import { useEffect, useRef } from 'react';

export function useConsultaPeriodica(consultar: () => void, intervalo: number, ativo = true) {
  const ultima = useRef(consultar);

  useEffect(() => {
    ultima.current = consultar;
  });

  useEffect(() => {
    if (!ativo) return;
    const executar = () => {
      if (document.visibilityState === 'visible') ultima.current();
    };
    const relogio = window.setInterval(executar, intervalo);
    document.addEventListener('visibilitychange', executar);
    return () => {
      window.clearInterval(relogio);
      document.removeEventListener('visibilitychange', executar);
    };
  }, [intervalo, ativo]);
}
