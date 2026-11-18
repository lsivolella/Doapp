import { ScanLine } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import Button from '@/components/Button/Button';
import TextField from '@/components/Field/TextField';
import { ApiError } from '@/services/api';
import { entregarComCodigo } from '@/services/reservas';
import type { Reserva } from '@/types/reserva';

interface ConfirmarComCodigoProps {
    reservaId: string;
    codigoInicial?: string;
    aoConcluir: (reserva: Reserva) => void;
}

function soNumeros(valor: string) {
    return valor.replace(/\D/g, '').slice(0, 6);
}

function ConfirmarComCodigo({ reservaId, codigoInicial = '', aoConcluir }: ConfirmarComCodigoProps) {
    const [codigo, setCodigo] = useState(soNumeros(codigoInicial));
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState<string | null>(null);

    async function confirmar(evento: FormEvent) {
        evento.preventDefault();
        if (codigo.length !== 6) {
            setErro('Digite os 6 números do código de entrega.');
            return;
        }
        setEnviando(true);
        setErro(null);
        try {
            aoConcluir(await entregarComCodigo(reservaId, codigo));
        } catch (e) {
            setErro(e instanceof ApiError
                ? e.erroDoCampo('codigo') ?? e.message
                : 'Não foi possível confirmar agora. Tente de novo em instantes.');
        } finally {
            setEnviando(false);
        }
    }

    return (
        <form noValidate onSubmit={confirmar} aria-labelledby='titulo-confirmar-codigo' className='flex flex-col gap-4 rounded-card bg-background p-5'>
            <div className='flex flex-col gap-1'>
                <h2 id='titulo-confirmar-codigo' className='flex items-center gap-2 text-title-3'>
                    <ScanLine size={20} aria-hidden />
                    Confirmar a entrega
                </h2>
                <p className='text-body text-muted'>
                    Na hora da entrega, aponte a câmera do celular para o QR code de quem vai receber, ou digite os 6 números que a pessoa disser.
                </p>
            </div>
            <TextField
                label='Código de entrega'
                name='codigo'
                inputMode='numeric'
                autoComplete='one-time-code'
                placeholder='000 000'
                value={codigo.length > 3 ? `${codigo.slice(0, 3)} ${codigo.slice(3)}` : codigo}
                onChange={(evento) => {
                    setCodigo(soNumeros(evento.target.value));
                    setErro(null);
                }}
                error={erro ?? undefined}
                className='font-mono text-title-3 tracking-[0.2em]'
            />
            <Button type='submit' loading={enviando} className='w-full'>Confirmar entrega</Button>
        </form>
    );
}

export default ConfirmarComCodigo;
