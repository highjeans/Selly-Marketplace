import React from 'react';
import { ImageOffIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

const PlaceHolderImage: React.FC<{
    children?: React.ReactNode;
    className?: string;
}> = ({ children = [], className = '', ...props }) => {
    return (
        <div className={twMerge('bg-secondary-4', className)} {...props}>
            <div className="text-secondary-2 relative top-1/2 left-1/2 m-0 flex -translate-x-1/2 -translate-y-1/2 transform flex-col items-center">
                <ImageOffIcon aria-label="No image icon" />
                <p>No image :(</p>
                {children}
            </div>
        </div>
    );
};

export default PlaceHolderImage;
