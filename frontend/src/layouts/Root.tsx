import { Outlet } from 'react-router';

import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

function RootLayout() {
    return (
        <div className="flex h-[100dvh] w-full flex-col">
            <Navbar />
            <div className="flex w-full flex-grow flex-col items-center">
                <div className="my-4 flex w-full max-w-6xl flex-grow flex-col px-4 sm:my-8 sm:px-16">
                    <Outlet />
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default RootLayout;
