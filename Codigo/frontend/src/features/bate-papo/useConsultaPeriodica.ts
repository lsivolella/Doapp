import { useEffect, useRef } from 'react';

/**
 * Chama `consultar` a cada `intervalo` milissegundos enquanto a aba estiver visível, e logo que ela volta a ficar
 * visível. É o "tempo real" da primeira versão do bate-papo (consulta periódica, sem WebSocket).
 */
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
