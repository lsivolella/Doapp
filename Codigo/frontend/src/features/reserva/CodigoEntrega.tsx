import { QrCode } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

import { formatarCodigoEntrega, linkEntrega } from '@/types/reserva';

interface CodigoEntregaProps {
    reservaId: string;
    codigo: string;
}

function CodigoEntrega({ reservaId, codigo }: CodigoEntregaProps) {
    const link = linkEntrega(reservaId, codigo);
    const [svg, setSvg] = useState<{ link: string; conteudo: string } | null>(null);

    useEffect(() => {
        let ativo = true;
        QRCode.toString(link, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' })
            .then((conteudo) => ativo && setSvg({ link, conteudo }))
            .catch(() => undefined);
        return () => {
            ativo = false;
        };
    }, [link]);

    return (
        <section aria-labelledby='titulo-codigo-entrega' className='flex flex-col items-center gap-4 rounded-card bg-background p-5 text-center'>
            <div className='flex flex-col gap-1'>
                <h2 id='titulo-codigo-entrega' className='flex items-center justify-center gap-2 text-title-3'>
                    <QrCode size={20} aria-hidden />
                    Código de entrega
                </h2>
                <p className='text-body text-muted'>
                    Na hora de pegar o item, mostre este código para quem está doando. É assim que vocês dois confirmam a entrega.
                </p>
            </div>
            {svg?.link === link ? (
                <div
                    role='img'
                    aria-label='QR code de entrega'
                    className='size-52 rounded-2xl bg-white p-2 [&>svg]:size-full'
                    dangerouslySetInnerHTML={{ __html: svg.conteudo }}
                />
            ) : (
                <div aria-hidden className='size-52 animate-pulse rounded-2xl bg-surface-soft' />
            )}
            <p className='flex flex-col gap-1'>
                <span className='text-caption text-muted'>Se a câmera não funcionar, diga os números:</span>
                <span className='font-mono text-[2rem] font-semibold tracking-[0.2em]' aria-label={`Código ${codigo.split('').join(' ')}`}>
                    {formatarCodigoEntrega(codigo)}
                </span>
            </p>
            <p className='text-caption text-muted'>Não envie este código antes de receber o item.</p>
        </section>
    );
}

export default CodigoEntrega;
