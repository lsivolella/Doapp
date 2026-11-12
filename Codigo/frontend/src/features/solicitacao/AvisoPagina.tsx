import { CircleAlert, SearchX } from 'lucide-react';
import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import EstadoVazio from '@/components/EstadoVazio';

interface AvisoPaginaProps {
    titulo: string;
    mensagem?: string;
    voltarPara?: string;
    textoVoltar?: string;
}

function AvisoPagina({ titulo, mensagem, voltarPara = '/', textoVoltar = 'Voltar para o início' }: AvisoPaginaProps) {
    return (
        <EstadoVazio
            role='alert'
            icone={CircleAlert}
            iconeApoio={SearchX}
            tom='highlight'
            tomApoio='accent'
            rotulo='Algo deu errado'
            titulo={titulo}
            texto={mensagem}
        >
            <Link to={voltarPara} className={buttonClasses('primary')}>{textoVoltar}</Link>
        </EstadoVazio>
    );
}

export default AvisoPagina;
