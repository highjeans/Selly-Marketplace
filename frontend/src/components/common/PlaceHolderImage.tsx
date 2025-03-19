import React from 'react';
import { ImageIcon } from 'lucide-react';

const PlaceHolderImage: React.FC = () => {
    return (
        <div className="bg-secondary-4 h-full w-full">
            <ImageIcon className="text-secondary-2 mx-auto" />
        </div>
    );
};

export default PlaceHolderImage;
