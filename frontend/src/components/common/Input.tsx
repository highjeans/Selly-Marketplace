import { twMerge } from 'tailwind-merge';

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input: React.FC<InputProps> = ({ className, ...props }) => {
    return (
        <input
            className={twMerge(
                'border-secondary-4 bg-secondary-5 text-secondary-2 placeholder:text-secondary-4 focus:ring-blue-1 w-full rounded-md border-2 px-4 py-2 text-sm focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70',
                className
            )}
            {...props}
        />
    );
};

export default Input;
