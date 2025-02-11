import { Outlet } from 'react-router';

import Nav from '../components/Nav';
import Footer from '../components/Footer';

function RootLayout() {
    return (
        <div className="flex h-[100dvh] w-full flex-col">
            <Nav />
            <div className="flex w-full flex-grow flex-col items-center">
                <div className="my-2 flex w-full max-w-6xl flex-grow flex-col px-4 sm:my-8 sm:px-16">
                    <Outlet />
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default RootLayout;
