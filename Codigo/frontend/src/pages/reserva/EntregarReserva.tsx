import { LoaderCircle } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';

import RotuloNumerado from '@/components/RotuloNumerado';
import ConfirmarComCodigo from '@/features/reserva/ConfirmarComCodigo';
import { useReserva } from '@/features/reserva/useReservas';
import AvisoPagina from '@/features/solicitacao/AvisoPagina';

function EntregarReserva() {
    const { id } = useParams();
    const [parametros] = useSearchParams();
    const navegar = useNavigate();
    const { reserva, carregando, erro } = useReserva(id);

    if (carregando) {
        return (
            <p role='status' className='flex items-center justify-center gap-2 py-16 text-body-l text-muted'>
                <LoaderCircle size={20} className='animate-spin' aria-hidden />
                Carregando…
            </p>
        );
    }
    if (erro || !reserva) return <AvisoPagina titulo='Algo deu errado' mensagem={erro ?? undefined} />;
    if (!reserva.souDoador || reserva.situacao !== 'CONFIRMADA') return <Navigate to={`/reservas/${reserva.id}`} replace />;

    return (
        <div className='mx-auto flex max-w-xl flex-col gap-6 pt-4 pb-16 lg:pt-8'>
            <header className='flex flex-col gap-3'>
                <RotuloNumerado>{reserva.doacaoTitulo ?? 'Doação'}</RotuloNumerado>
                <h1 className='text-title-1 font-semibold'>Entregar para {reserva.receptorNome ?? 'a pessoa interessada'}</h1>
                <p className='text-body-l text-muted'>Confira se é a pessoa certa e confirme a entrega.</p>
            </header>
            <ConfirmarComCodigo
                reservaId={reserva.id}
                codigoInicial={parametros.get('codigo') ?? ''}
                aoConcluir={() => navegar(`/reservas/${reserva.id}`, { replace: true })}
            />
            <Link to={`/reservas/${reserva.id}`} className='self-center text-label underline underline-offset-4'>Voltar para a reserva</Link>
        </div>
    );
}

export default EntregarReserva;
