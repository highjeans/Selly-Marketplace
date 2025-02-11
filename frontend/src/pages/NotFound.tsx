import { Link } from 'react-router';

function NotFound() {
    return (
        <div className="flex flex-grow flex-col items-center justify-center">
            <h1 className="text-secondary-1 text-6xl font-bold">404</h1>
            <Link
                to="/"
                className="text-secondary-3 hover:text-secondary-2 text-2xl"
            >
                Return home
            </Link>
        </div>
    );
}

export default NotFound;
