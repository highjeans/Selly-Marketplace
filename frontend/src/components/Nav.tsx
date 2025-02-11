import { Link } from 'react-router';

function Avatar({ url, name }: { url?: string; name: string }) {
    return (
        <div className="bg-primary-1 text-light-gray-1 flex h-10 w-10 items-center justify-center rounded-full">
            {name.length > 0 ? name[0] : '?'}
        </div>
    );
}

function Nav() {
    return (
        <div className="mx-auto h-16 w-full max-w-4xl">
            <div className="my-4 flex w-full flex-row items-center justify-between px-4 sm:px-16">
                <Link to="/" className="text-secondary-1 text-xl font-bold">
                    Selly Marketplace
                </Link>
                <div className="flex flex-row gap-4">
                    <Link to="/profile">
                        <Avatar name="fred" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Nav;
