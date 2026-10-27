import { Outlet } from 'react-router';

import AppHeader from '@/components/AppHeader/AppHeader';

function MainLayout() {
    return (
        <div className="px-4 py-5 md:px-10 lg:px-20">
            <AppHeader />
            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default MainLayout;