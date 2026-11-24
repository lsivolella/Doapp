import { Heart, ImageOff, MapPin } from 'lucide-react';

import Selo from './Selo';
import SeloVerificado from './SeloVerificado';

interface ItemCardProps {
    title?: string;
    description?: string;
    photoUrl?: string;
    chips?: string[];
    location?: string;
    likes?: number;
    status?: string;
    verified?: boolean;
    /** Aviso em destaque abaixo das etiquetas, como "2 interessados" para quem doa. */
    highlight?: string;
}

function ItemCard({ title, description, photoUrl, chips = [], location, likes, status, verified = false, highlight }: ItemCardProps) {
    return (
        <article className='flex flex-col gap-3'>
            <div className='relative flex aspect-[6/5] items-center justify-center overflow-hidden rounded-3xl bg-sage-soft'>
                {status && (
                    <Selo tom='reservada' className='absolute top-3 left-3'>
                        {status}
                    </Selo>
                )}
                {photoUrl
                    ? <img src={photoUrl} alt='' className='size-full object-cover' />
                    : <ImageOff size={36} className='text-sage' aria-label='Sem foto' />}
            </div>
            <div className='flex flex-col gap-2 px-1'>
                <h3 className='text-title-3 text-balance'>{title || 'Nome do item'}</h3>
                {verified && <SeloVerificado compacto className='self-start' />}
                <p className='line-clamp-2 text-body text-muted'>
                    {description || 'A descrição do item aparece aqui.'}
                </p>
                {chips.length > 0 && (
                    <ul className='flex flex-wrap gap-1.5'>
                        {chips.map((chip) => (
                            <li key={chip} className='rounded-full bg-surface-soft px-2.5 py-1 text-caption-medium'>{chip}</li>
                        ))}
                    </ul>
                )}
                {highlight && (
                    <p className='self-start rounded-full bg-highlight-soft px-3 py-1 text-caption-medium text-foreground'>{highlight}</p>
                )}
                <div className='flex items-center justify-between text-caption text-muted'>
                    <span className='flex items-center gap-1'>
                        <MapPin size={16} aria-hidden />
                        {location || 'Seu bairro'}
                    </span>
                    {likes !== undefined && (
                        <span className='flex items-center gap-1' aria-label={`${likes} curtidas`}>
                            <Heart size={16} aria-hidden />
                            {likes}
                        </span>
                    )}
                </div>
            </div>
        </article>
    );
}

export default ItemCard;
