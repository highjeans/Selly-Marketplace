import { Link } from 'react-router';
import { Github, ExternalLink, Contrast } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

function CustomLink({ text, to }: { text: string; to: string }) {
    return (
        <Link to={to}>
            <div className="text-secondary-4 hover:text-secondary-5 flex flex-row items-center gap-1">
                <p className="leading-5">{text}</p>
                <ExternalLink width={12} />
            </div>
        </Link>
    );
}

function Footer() {
    const theme = useTheme();

    return (
        <div className="bg-secondary-1 flex flex-col flex-wrap py-4">
            <div className="mx-auto w-full max-w-6xl">
                <div className="flex w-full flex-col gap-8 px-4 sm:px-16">
                    <div className="flex w-full flex-row flex-wrap justify-between gap-y-4">
                        <div className="flex min-w-[320px] flex-col">
                            <h2 className="text-primary-4 text-lg font-bold">
                                Selly Marketplace
                            </h2>
                            <Link
                                to="https://github.com/uob-team-project/team15"
                                className="text-secondary-4 hover:text-secondary-5 flex gap-2 hover:cursor-pointer"
                            >
                                <Github width={16} />
                                Made by Team 15
                            </Link>
                            <button
                                onClick={() => theme.toggle()}
                                className="text-secondary-4 hover:text-secondary-5 flex gap-2 hover:cursor-pointer"
                            >
                                <Contrast width={16} />
                                Toggle High Contrast Mode
                            </button>
                        </div>
                        <div className="flex flex-col">
                            <h3 className="text-primary-4 font-bold">
                                Public Links
                            </h3>
                            <div className="flex flex-col">
                                <CustomLink
                                    text="GDPR Policy"
                                    to="/gdpr-policy"
                                />
                                <CustomLink text="Login" to="/login" />
                                <CustomLink text="Sign Up" to="/signup" />
                                <CustomLink
                                    text="Forgot Password"
                                    to="/forgot-password"
                                />
                                <CustomLink
                                    text="View Listings"
                                    to="/listings"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-row items-center justify-center gap-4">
                        <p className="text-secondary-4 w-fit">
                            © Team 15 Contributors
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Footer;
