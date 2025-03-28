import { Loader2 } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

export const Loading: React.FC<{ className?: string }> = ({
    className = '',
}) => (
    <div
        className={twMerge(
            'flex flex-grow items-center justify-center',
            className
        )}
    >
        <Loader2 size="32" className="text-primary-1 animate-spin" />
    </div>
);
