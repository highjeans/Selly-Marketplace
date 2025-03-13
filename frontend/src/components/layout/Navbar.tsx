import { useAuth } from '@/hooks/useAuth';
import { Dialog, DialogBackdrop, DialogPanel } from '@headlessui/react';
import { LogIn, Mail, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Button from '@/components/common/Button';
import env from '@/lib/env';
import Image from '../common/Image';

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

function Avatar({ url, name }: { url: string; name: string }) {
    return (
        <Image
            src={url}
            fallback={
                <div className="bg-primary-1 text-light-gray-1 flex h-10 w-10 items-center justify-center rounded-full">
                    {name.length > 0 ? name[0] : '?'}
                </div>
            }
            className="h-10 w-10 rounded-full"
        />
    );
}

function MobileNav({
    isLoggedIn,
    mobileNavOpen,
    setMobileNavOpen,
}: {
    isLoggedIn: boolean;
    mobileNavOpen: boolean;
    setMobileNavOpen: (open: boolean) => void;
}) {
    return (
        <Dialog
            open={mobileNavOpen}
            onClose={() => setMobileNavOpen(false)}
            transition
            className="relative z-50"
        >
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-[#000000] opacity-30 transition-opacity duration-300 data-[closed]:opacity-0"
            />
            <DialogPanel
                transition
                className="bg-primary-4 fixed inset-y-0 left-0 flex h-full w-80 max-w-xs translate-x-0 flex-col justify-end gap-2 p-4 transition-transform duration-200 data-[closed]:-translate-x-full"
            >
                <X
                    className="text-secondary-1 absolute top-4 right-4 cursor-pointer"
                    onClick={() => setMobileNavOpen(false)}
                />
                {isLoggedIn ? (
                    <>
                        <Link to="/notifications">
                            <Button variant="secondary" className="w-full">
                                Notifications
                            </Button>
                        </Link>
                        <Link to="/profile">
                            <Button variant="primary" className="w-full">
                                Your Profile
                            </Button>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link to="/login">
                            <Button variant="secondary" className="w-full">
                                Login
                            </Button>
                        </Link>
                        <Link to="/signup">
                            <Button
                                variant="primary"
                                className="flex w-full flex-row items-center justify-center gap-2"
                            >
                                <LogIn width={16} height={16} />
                                Sign Up
                            </Button>
                        </Link>
                    </>
                )}
            </DialogPanel>
        </Dialog>
    );
}

function Nav() {
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    const { token, user, isLoggedIn } = useAuth();
    const [me, setMe] = useState<{
        user: { fullName: string }; // i think this is what the api returns that we need?
    } | null>(null);

    // probably should use react-query here..
    useEffect(() => {
        if (isLoggedIn()) {
            fetch(`${env.VITE_API_URL}/profiles/me`, {
                method: 'GET',
                headers: {
                    Authorization: 'Bearer ' + token,
                },
            })
                .then((res) => res.json())
                .then((data) => setMe(data));
        }
    }, [token, isLoggedIn]);

    return (
        <>
            <div className="mx-auto flex h-16 w-full max-w-6xl items-center">
                <div className="my-4 flex w-full flex-row items-center justify-between px-4 sm:px-16">
                    <Link to="/" className="text-secondary-1 text-xl font-bold">
                        Selly Marketplace
                    </Link>
                    <div className="hidden flex-row items-center gap-8 sm:flex">
                        {isLoggedIn() ? (
                            <>
                                <Link to="/notifications">
                                    <Notifications count={5} />
                                </Link>
                                <Link to="/profile">
                                    <Avatar
                                        url={
                                            env.VITE_API_URL +
                                            '/profiles/avatar' +
                                            user?.id
                                        }
                                        name={me?.user?.fullName || '?'}
                                    />
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="text-secondary-3 hover:text-secondary-2"
                                >
                                    Login
                                </Link>
                                <Link to="/signup">
                                    <Button className="flex flex-row items-center gap-2 px-6 py-2">
                                        <LogIn width={16} height={16} />
                                        Sign Up
                                    </Button>
                                </Link>
                            </>
                        )}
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
                isLoggedIn={isLoggedIn()}
                mobileNavOpen={mobileNavOpen}
                setMobileNavOpen={setMobileNavOpen}
            />
        </>
    );
}

export default Nav;
