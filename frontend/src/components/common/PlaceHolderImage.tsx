import React from 'react';
import { ImageOffIcon } from 'lucide-react';

const PlaceHolderImage: React.FC<{ children?: React.ReactNode }> = ({
    children = [],
}) => {
    return (
        <div className="bg-secondary-4 h-full w-full">
            <div className="text-secondary-2 absolute top-1/2 left-1/2 m-0 flex -translate-x-1/2 -translate-y-1/2 transform flex-col items-center">
                <ImageOffIcon />
                <p>No image :(</p>
                {children}
            </div>
        </div>
    );
};

export default PlaceHolderImage;
