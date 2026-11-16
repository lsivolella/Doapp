import { useEffect, useState } from 'react';

type PedidoInstalacao = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

export function useInstalarApp() {
  const [pedido, setPedido] = useState<PedidoInstalacao | null>(null);

  useEffect(() => {
    const guardar = (evento: Event) => {
      evento.preventDefault();
      setPedido(evento as PedidoInstalacao);
    };
    const instalado = () => setPedido(null);
    window.addEventListener('beforeinstallprompt', guardar);
    window.addEventListener('appinstalled', instalado);
    return () => {
      window.removeEventListener('beforeinstallprompt', guardar);
      window.removeEventListener('appinstalled', instalado);
    };
  }, []);

  async function instalar() {
    if (!pedido) return;
    await pedido.prompt();
    await pedido.userChoice.catch(() => undefined);
    setPedido(null);
  }

  return { podeInstalar: pedido !== null, instalar };
}
