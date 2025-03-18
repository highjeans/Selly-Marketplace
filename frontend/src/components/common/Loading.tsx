import { Loader2 } from 'lucide-react';

export const Loading: React.FC = () => (
    <div className="flex flex-grow items-center justify-center">
        <Loader2 size="32" className="text-primary-1 animate-spin" />
    </div>
);
