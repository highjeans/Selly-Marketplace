import { twMerge } from 'tailwind-merge';
import React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'tertiary' | 'success' | 'danger';
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ variant = 'primary', className, ...props }, ref) => {
        const styles: Record<string, string> = {
            primary: 'bg-primary-1 text-primary-4',
            secondary: 'bg-secondary-5 text-secondary-1',
            tertiary: 'bg-primary-2 text-primary-4',
            success: 'bg-green-1 text-light-gray-1',
            danger: 'bg-red-1 text-light-gray-1',
        };

        return (
            <button
                ref={ref}
                className={twMerge(
                    'relative h-fit w-fit cursor-pointer overflow-hidden rounded-md px-12 py-3 text-sm transition-all duration-200 ease-in-out hover:brightness-90 focus:ring focus:outline-none disabled:cursor-not-allowed disabled:opacity-70',
                    styles[variant],
                    className
                )}
                {...props}
            />
        );
    }
);

Button.displayName = 'Button';

export default Button;
