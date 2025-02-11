import { Mail, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { twMerge } from 'tailwind-merge';

function Notifications({ count }: { count: number }) {
    return (
        <div className="relative">
            <Mail
                width={28}
                height={28}
                strokeWidth={2}
                className="text-secondary-2"
            />
            {count > 0 && (
                <div className="bg-red-1 text-light-gray-1 absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full text-sm">
                    {count}
                </div>
            )}
        </div>
    );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function Avatar({ url, name }: { url?: string; name: string }) {
    return (
        <div className="bg-primary-1 text-light-gray-1 flex h-10 w-10 items-center justify-center rounded-full">
            {name.length > 0 ? name[0] : '?'}
        </div>
    );
}

function MobileNav({
    mobileNavOpen,
    setMobileNavOpen,
}: {
    mobileNavOpen: boolean;
    setMobileNavOpen: (open: boolean) => void;
}) {
    return (
        <div
            className={twMerge(
                'transition-color absolute top-0 left-0 flex h-full w-full bg-[#00000099] duration-300',
                mobileNavOpen
                    ? 'bg-[#00000099]'
                    : 'pointer-events-none bg-transparent'
            )}
            onClick={() => setMobileNavOpen(false)}
        >
            <div
                className={twMerge(
                    'bg-primary-4 absolute top-0 flex h-full w-80 transform flex-col gap-2 p-4 transition-transform duration-300',
                    mobileNavOpen ? 'translate-x-0' : '-translate-x-80'
                )}
            >
                <X
                    className="text-secondary-1 absolute top-4 right-4 cursor-pointer"
                    onClick={() => setMobileNavOpen(false)}
                />
                <Link to="/listings" className="text-secondary-1">
                    Listings
                </Link>
                <Link to="/notifications" className="text-secondary-1">
                    Notifications
                </Link>
                <Link to="/profile" className="text-secondary-1">
                    Profile
                </Link>
            </div>
        </div>
    );
}

function Nav() {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    return (
        <>
            <div className="mx-auto h-16 w-full max-w-6xl">
                <div className="my-4 flex w-full flex-row items-center justify-between px-4 sm:px-16">
                    <Link to="/" className="text-secondary-1 text-xl font-bold">
                        Selly Marketplace
                    </Link>
                    <div className="hidden flex-row items-center gap-8 sm:flex">
                        <Link to="/notifications">
                            <Notifications count={5} />
                        </Link>
                        <Link to="/profile">
                            <Avatar name="fred" />
                        </Link>
                    </div>
                    <div className="flex sm:hidden">
                        <Menu
                            className="text-secondary-1"
                            onClick={() => setMobileNavOpen(!mobileNavOpen)}
                        />
                    </div>
                </div>
            </div>
            <MobileNav
                mobileNavOpen={mobileNavOpen}
                setMobileNavOpen={setMobileNavOpen}
            />
        </>
    );
}

export default Nav;
