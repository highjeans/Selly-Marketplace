import { useAuth } from '@/hooks/useAuth';
import {
    Dialog,
    DialogBackdrop,
    DialogPanel,
    Popover,
    PopoverButton,
    PopoverPanel,
} from '@headlessui/react';
import {
    Bookmark,
    BadgeDollarSignIcon,
    LogIn,
    Mail,
    MenuIcon,
    X,
    Shield,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Button from '@/components/common/Button';
import env from '@/lib/env';
import Avatar from '../common/Avatar';
import { default as NotificationButon } from '../Notification/NavButton';
import { useQuery } from 'react-query';

function Messages({ count }: { count: number }) {
    return (
        <div className="relative">
            <Mail
                width={28}
                height={28}
                strokeWidth={2}
                className="text-secondary-2 hc-thinbutton"
            />
            {count > 0 && (
                <div className="bg-red-1 text-light-gray-1 absolute -top-[4px] -right-[6px] flex h-4 w-4 items-center justify-center rounded-full text-sm">
                    {count}
                </div>
            )}
        </div>
    );
}

function MobileNav({
    isLoggedIn,
    mobileNavOpen,
    setMobileNavOpen,
    isAdmin,
}: {
    isLoggedIn: boolean;
    mobileNavOpen: boolean;
    setMobileNavOpen: (open: boolean) => void;
    isAdmin: boolean;
}) {
    return (
        <Dialog
            open={mobileNavOpen}
            onClose={() => setMobileNavOpen(false)}
            transition
            className="relative z-50"
            title="Mobile navigation"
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
                        {isAdmin && (
                            <Link to="/admin" aria-label="Go to admin">
                                <Button variant="secondary" className="w-full">
                                    Admin
                                </Button>
                            </Link>
                        )}
                        <Link
                            to="/notifications"
                            aria-label="Go to notifications"
                        >
                            <Button variant="secondary" className="w-full">
                                Notifications
                            </Button>
                        </Link>
                        <Link to="/offers" aria-label="Go to offers">
                            <Button variant="secondary" className="w-full">
                                Offers
                            </Button>
                        </Link>
                        <Link to="/messages" aria-label="Go to messages">
                            <Button variant="secondary" className="w-full">
                                Messages
                            </Button>
                        </Link>
                        <Link to="/watchlist" aria-label="Got to watchlist">
                            <Button variant="tertiary" className="w-full">
                                Watchlist
                            </Button>
                        </Link>
                        <Link to="/profile" aria-label="Go to profile">
                            <Button variant="primary" className="w-full">
                                Your Profile
                            </Button>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link to="/login" aria-label="Login">
                            <Button variant="secondary" className="w-full">
                                Login
                            </Button>
                        </Link>
                        <Link to="/signup" aria-label="Signup">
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
    const isAdmin = user?.roles.includes('ROLE_ADMIN') ?? false;
    const [me, setMe] = useState<{
        displayName: string;
        profileImage: Blob;
    } | null>(null);
    const { data: numUnreadMessages } = useQuery<number>({
        queryKey: ['unread'],
        queryFn: async () => {
            return Number.parseInt(
                await (
                    await fetch(`${env.VITE_API_URL}/messages/unread`, {
                        headers: {
                            Authorization: 'Bearer ' + token,
                        },
                    })
                ).text()
            );
        },
        refetchInterval: 2000,
        enabled: isLoggedIn(),
    });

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
                        {user ? (
                            <>
                                {isAdmin && (
                                    <Link
                                        to="/admin"
                                        aria-label="Go to admin"
                                        className="text-secondary-2"
                                    >
                                        <Shield size={28} />
                                    </Link>
                                )}
                                <NotificationButon />
                                <Popover>
                                    <PopoverButton>
                                        <BadgeDollarSignIcon
                                            size={28}
                                            strokeWidth={2}
                                            className="text-secondary-2 overflow-show hc-thinbutton mt-1 cursor-pointer"
                                            aria-label="Offers"
                                        />
                                    </PopoverButton>
                                    <PopoverPanel
                                        anchor="bottom"
                                        className="bg-secondary-5 mt-1 flex flex-col rounded-xl border-(length:--border-hc) px-4 py-2 drop-shadow-xl"
                                    >
                                        {({ close }) => {
                                            return (
                                                <>
                                                    <h1 className="text-secondary-1 text-xl font-bold">
                                                        Offers
                                                    </h1>
                                                    <Link
                                                        to="/offers/made"
                                                        onClick={() => close()}
                                                        className="text-secondary-1 hover:text-primary-2 hover:underline"
                                                    >
                                                        Made
                                                    </Link>
                                                    <Link
                                                        to="/offers/received"
                                                        onClick={() => close()}
                                                        className="text-secondary-1 hover:text-primary-2 hover:underline"
                                                    >
                                                        Received
                                                    </Link>
                                                </>
                                            );
                                        }}
                                    </PopoverPanel>
                                </Popover>

                                <Link
                                    to="/watchlist"
                                    aria-label="Go to watchlist"
                                >
                                    <Bookmark
                                        width={28}
                                        height={28}
                                        strokeWidth={2}
                                        className="text-secondary-2 hc-thinbutton"
                                        aria-label="Watchlist"
                                    />
                                </Link>
                                <Link
                                    to="/messages"
                                    aria-label="Go to messages"
                                >
                                    <Messages count={numUnreadMessages ?? 0} />
                                </Link>
                                <Link to="/profile" aria-label="Go to profile">
                                    <Avatar
                                        data={me?.profileImage}
                                        name={me?.displayName}
                                        alt="Your profile picture"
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
                        <MenuIcon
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
                isAdmin={isAdmin}
            />
        </>
    );
}

export default Nav;
