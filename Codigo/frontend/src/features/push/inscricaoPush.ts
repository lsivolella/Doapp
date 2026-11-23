import { buscarChavePush, cancelarAparelho, inscreverAparelho } from '@/services/push';

export type EstadoPush = 'sem-suporte' | 'indisponivel' | 'bloqueado' | 'desligado' | 'ligado';

export function temSuporte() {
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

function chaveEmBytes(base64: string) {
  const normal = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(normal), (caractere) => caractere.charCodeAt(0));
}

async function inscricaoAtual() {
  const registro = await navigator.serviceWorker.ready;
  return registro.pushManager.getSubscription();
}

export async function estadoAtual(): Promise<EstadoPush> {
  if (!temSuporte()) return 'sem-suporte';
  const { chavePublica } = await buscarChavePush();
  if (!chavePublica) return 'indisponivel';
  if (Notification.permission === 'denied') return 'bloqueado';
  return Notification.permission === 'granted' && (await inscricaoAtual()) ? 'ligado' : 'desligado';
}

export async function ligar(): Promise<EstadoPush> {
  const { chavePublica } = await buscarChavePush();
  if (!chavePublica) return 'indisponivel';
  const permissao = await Notification.requestPermission();
  if (permissao !== 'granted') return permissao === 'denied' ? 'bloqueado' : 'desligado';
  const registro = await navigator.serviceWorker.ready;
  const inscricao = (await registro.pushManager.getSubscription())
    ?? (await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveEmBytes(chavePublica) }));
  await inscreverAparelho(inscricao.toJSON());
  return 'ligado';
}

export async function desligar(): Promise<EstadoPush> {
  if (!temSuporte()) return 'sem-suporte';
  const inscricao = await inscricaoAtual();
  if (inscricao) {
    await cancelarAparelho(inscricao.endpoint).catch(() => undefined);
    await inscricao.unsubscribe().catch(() => false);
  }
  return 'desligado';
}

export async function desligarAoSair() {
  if (!temSuporte() || !navigator.serviceWorker.controller) return;
  await desligar().catch(() => undefined);
}
