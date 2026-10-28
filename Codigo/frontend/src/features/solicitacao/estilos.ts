// Classes dos botões e links do fluxo de pedidos. Áreas de toque com pelo menos 44 px.

const base =
  'inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-7 text-button transition ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

export const botaoPrimario = `${base} bg-accent font-bold text-accent-foreground hover:brightness-95`;

export const botaoSecundario = `${base} border-[1.5px] border-border bg-surface font-semibold text-foreground hover:bg-background`;

export const botaoIcone =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground hover:bg-surface ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground';

export const linkTexto =
  'inline-flex min-h-11 items-center px-1 text-link underline underline-offset-4 hover:no-underline ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground';
