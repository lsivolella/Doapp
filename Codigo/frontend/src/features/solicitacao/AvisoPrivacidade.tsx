import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

interface AvisoPrivacidadeProps {
    titulo: string;
    children: ReactNode;
}

function AvisoPrivacidade({ titulo, children }: AvisoPrivacidadeProps) {
    return (
        <section className="flex items-start gap-3.5 rounded-2xl border border-border/15 bg-surface p-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-highlight">
                <ShieldCheck className="size-5" aria-hidden />
            </span>
            <div className="flex flex-col gap-1.5">
                <h2 className="text-subtitle">{titulo}</h2>
                <p className="text-body leading-normal text-muted">{children}</p>
            </div>
        </section>
    );
}

export default AvisoPrivacidade;
