import { CircleAlert } from 'lucide-react';

function ErroGeral({ mensagem }: { mensagem: string }) {
    return (
        <div
            role='alert'
            tabIndex={-1}
            data-erro-geral
            className='flex items-start gap-3 rounded-card border border-danger/40 bg-danger-soft/60 p-4 text-body leading-snug text-danger outline-none'
        >
            <CircleAlert size={18} className='mt-px shrink-0' aria-hidden />
            <p>{mensagem}</p>
        </div>
    );
}

export default ErroGeral;
