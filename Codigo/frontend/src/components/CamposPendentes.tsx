import { CircleAlert } from 'lucide-react';

import InfoBanner from './InfoBanner';

interface CamposPendentesProps {
    /** Nomes dos campos que ainda precisam de atenção; vazio não mostra nada. */
    campos: string[];
}

/** Lista, perto do botão de envio, os campos da etapa que faltam preencher ou corrigir. */
function CamposPendentes({ campos }: CamposPendentesProps) {
    if (campos.length === 0) return null;

    return (
        <InfoBanner
            tone='danger'
            role='alert'
            icon={<CircleAlert size={18} />}
            title={`Falta pouco. Confira ${campos.length === 1 ? 'este campo' : 'estes campos'}:`}
            items={campos}
            bullets
        />
    );
}

export default CamposPendentes;
