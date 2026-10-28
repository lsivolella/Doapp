import { Link } from 'react-router';

import { botaoSecundario } from './estilos';

interface AvisoPaginaProps {
    titulo: string;
    voltarPara?: string;
    textoVoltar?: string;
}

/** Página no lugar do conteúdo quando o pedido não carrega ou não pode ser aberto. */
function AvisoPagina({ titulo, voltarPara = '/', textoVoltar = 'Voltar para o início' }: AvisoPaginaProps) {
    return (
        <div className="mx-auto flex w-full max-w-xl flex-col items-start gap-6 px-4 py-16">
            <h1 className="text-title-3 leading-snug">{titulo}</h1>
            <Link to={voltarPara} className={botaoSecundario}>
                {textoVoltar}
            </Link>
        </div>
    );
}

export default AvisoPagina;
