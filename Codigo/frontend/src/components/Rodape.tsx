import clsx from 'clsx';
import { Link } from 'react-router';

import Logo from '@/components/AppHeader/Logo';

const PLATAFORMA = {
    titulo: 'Plataforma',
    links: [
        { rotulo: 'Doações e pedidos', para: '/' },
        { rotulo: 'Buscar', para: '/buscar' },
        { rotulo: 'Doar ou pedir', para: '/adicionar' },
    ],
};

const PARA_VISITANTE = {
    titulo: 'Para você',
    links: [
        { rotulo: 'Criar conta', para: '/criar-conta' },
        { rotulo: 'Entrar', para: '/entrar' },
        { rotulo: 'Dicas de segurança', para: '/dicas-de-seguranca' },
    ],
};

// Quem já entrou não precisa de "Criar conta" e "Entrar" (teste de usabilidade, #32).
const PARA_QUEM_ENTROU = {
    titulo: 'Para você',
    links: [
        { rotulo: 'Minhas doações', para: '/minhas-doacoes' },
        { rotulo: 'Dados da conta', para: '/conta' },
        { rotulo: 'Dicas de segurança', para: '/dicas-de-seguranca' },
    ],
};

function Rodape({ className, logado = false }: { className?: string; logado?: boolean }) {
    const colunas = [PLATAFORMA, logado ? PARA_QUEM_ENTROU : PARA_VISITANTE];
    return (
        <footer className={clsx('mt-16 bg-foreground text-background', className)}>
            <div className='container-pagina flex flex-col gap-12 py-14'>
                <div className='flex flex-col gap-10 md:flex-row md:justify-between'>
                    <div className='flex max-w-sm flex-col gap-4'>
                        <Logo tom='claro' />
                        <p className='text-body-l text-faint'>
                            Doe o que sobra, receba o que falta. Conectamos vizinhos, pessoas e instituições de Belo Horizonte.
                        </p>
                    </div>
                    <div className='grid grid-cols-2 gap-10 sm:gap-16'>
                        {colunas.map(({ titulo, links }) => (
                            <nav key={titulo} aria-label={titulo} className='flex flex-col gap-3'>
                                <p className='text-eyebrow text-highlight'>{titulo}</p>
                                <ul className='flex flex-col gap-2.5'>
                                    {links.map(({ rotulo, para }) => (
                                        <li key={para}>
                                            <Link
                                                to={para}
                                                className='rounded-sm text-body-l hover:text-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight'
                                            >
                                                {rotulo}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        ))}
                    </div>
                </div>
                <div className='flex flex-col gap-2 border-t border-background/15 pt-6 text-eyebrow text-faint sm:flex-row sm:justify-between'>
                    <p>© 2026 Doapp · Trabalho Interdisciplinar · PUC Minas</p>
                    <p>Alinhado ao ODS 11</p>
                </div>
            </div>
        </footer>
    );
}

export default Rodape;
