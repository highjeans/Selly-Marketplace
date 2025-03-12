import { twMerge } from 'tailwind-merge';
import React from 'react';

type InputProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const TextArea = React.forwardRef<HTMLTextAreaElement, InputProps>(
    ({ className, ...props }, ref) => {
        return (
            <textarea
                ref={ref}
                className={twMerge(
                    'border-secondary-4 bg-secondary-5 text-secondary-2 placeholder:text-secondary-4 focus:ring-blue-1 w-full rounded-md border-2 px-4 py-2 text-sm focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70',
                    className
                )}
                {...props}
            />
        );
    }
);

TextArea.displayName = 'TextArea';

export default TextArea;
