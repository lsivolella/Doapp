import { CirclePlus, House, Menu, MessagesSquare, UserRound } from 'lucide-react';

import NavButton from '../NavButton';
import Logo from './Logo';
import SearchBar from './SearchBar';

function AppHeader() {
    return (
        <>
            <div className="flex flex-row bg-primary text-primary-foreground">
                <Logo />
                <SearchBar />
                <NavButton icon={<House />} label="Início" to="/" />
                <NavButton icon={<MessagesSquare />} label="Bate-papo" to="/" />
                <NavButton icon={<CirclePlus />} label="Adicionar" to="/adicionar" />
                <NavButton icon={<UserRound />} label="Você" to="/" />
                <NavButton icon={<Menu />} label="Menu" to="/" />
            </div>
        </>
    );
}

export default AppHeader;