import { Construction, Sparkles } from 'lucide-react';
import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import EstadoVazio from '@/components/EstadoVazio';

function EmConstrucao() {
    return (
        <EstadoVazio
            icone={Construction}
            iconeApoio={Sparkles}
            tom='highlight'
            tomApoio='sage'
            rotulo='Em breve'
            titulo='Esta página ainda está em construção'
            texto='Em breve você vai poder ver tudo por aqui.'
        >
            <Link to='/' className={buttonClasses('dark')}>Voltar para o início</Link>
        </EstadoVazio>
    );
}

export default EmConstrucao;
