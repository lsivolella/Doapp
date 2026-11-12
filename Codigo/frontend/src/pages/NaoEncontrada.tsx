import { Gift, SearchX } from 'lucide-react';
import { Link } from 'react-router';

import { buttonClasses } from '@/components/Button/buttonStyles';
import EstadoVazio from '@/components/EstadoVazio';

function NaoEncontrada() {
    return (
        <EstadoVazio
            icone={SearchX}
            iconeApoio={Gift}
            tom='highlight'
            tomApoio='sage'
            rotulo='Página não encontrada · 404'
            titulo={<>Essa doação pode já ter <strong className='font-extrabold'>encontrado um dono</strong></>}
            texto='O link pode estar errado ou o item já foi entregue. Que tal ver o que está disponível agora?'
        >
            <Link to='/' className={buttonClasses('primary')}>Ver doações perto de mim</Link>
            <Link to='/dicas-de-seguranca' className={buttonClasses('secondary')}>Dicas de segurança</Link>
        </EstadoVazio>
    );
}

export default NaoEncontrada;
