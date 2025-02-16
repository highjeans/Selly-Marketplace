
import { twMerge } from 'tailwind-merge';
import React from 'react';

type LabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
    ({ className, ...props }, ref) => {
        return (
            <label
                ref={ref}
                className={twMerge('text-secondary-3 block text-sm', className)}
                {...props}
            />
        );
    }
);

Label.displayName = 'Label';

export default Label;
