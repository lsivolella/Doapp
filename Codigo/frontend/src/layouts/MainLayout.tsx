import { Outlet } from 'react-router';

import AppHeader from '@/components/AppHeader/AppHeader';

function MainLayout() {
    return (
        <div className="px-20 py-5">
            <AppHeader />
            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default MainLayout;