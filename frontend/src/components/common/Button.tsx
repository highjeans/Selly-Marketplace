import { twMerge } from 'tailwind-merge';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'success' | 'danger';
};

const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    className,
    ...props
}) => {
    const styles: Record<string, string> = {
        primary: 'bg-primary-1 text-primary-4 hover:brightness-90',
        secondary: 'bg-secondary-4 text-secondary-1',
        success: 'bg-green-1 text-light-gray-1',
        danger: 'bg-red-1 text-light-gray-1',
    };

    return (
        <button
            className={twMerge(
                'group relative w-fit cursor-pointer overflow-hidden rounded-md px-12 py-3 text-sm focus:ring focus:outline-none disabled:cursor-not-allowed disabled:opacity-70',
                styles[variant],
                className
            )}
            {...props}
        >
            <span className="absolute inset-0 rounded-md bg-inherit brightness-100 transition duration-300 group-hover:brightness-90 disabled:brightness-100"></span>
            <span className="relative flex flex-row items-center justify-center gap-2">
                {props.children}
            </span>
        </button>
    );
};

export default Button;
