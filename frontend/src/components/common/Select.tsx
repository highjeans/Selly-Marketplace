import { Select as HeadlessSelect } from '@headlessui/react';
import { twMerge } from 'tailwind-merge';
import React from 'react';
import { ChevronDown } from 'lucide-react';

type SelectProps = React.ComponentProps<typeof HeadlessSelect>;

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
    ({ className, children, ...props }, ref) => {
        return (
            <div className="relative w-fit">
                <HeadlessSelect
                    ref={ref}
                    className={twMerge(
                        'border-secondary-4 bg-secondary-5 text-secondary-2 placeholder:text-secondary-4 focus:ring-blue-1 appearance-none rounded-md border-2 px-4 py-2 pr-10 text-sm focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70',
                        className
                    )}
                    {...props}
                >
                    {children}
                </HeadlessSelect>
                <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <ChevronDown
                        className="text-secondary-4 h-5 w-5"
                        aria-hidden="true"
                    />
                </span>
            </div>
        );
    }
);

Select.displayName = 'Select';

type SelectItemProps = React.ComponentProps<'option'>;

const SelectItem = ({ children, className, ...props }: SelectItemProps) => {
    return (
        <option
            className={twMerge('text-secondary-2 bg-secondary-5', className)}
            {...props}
        >
            {children}
        </option>
    );
};

SelectItem.displayName = 'SelectItem';

export { Select, SelectItem };
