import React from 'react';
import fallbackImage from './fallback-img.jpg';

const ReviewProfile: React.FC<{
    profileId: string;
    displayName: string;
    paymentType: string;
    bio: string;
    profileImage: string;
    reviewCount: number;
    averageRating: number;
}> = ({ displayName, profileImage, reviewCount, averageRating }) => {
    return (
        <div style={{ padding: '1rem', width: '200px' }}>
            <img
                className="border-secondary-2 h-40 w-40 cursor-pointer rounded-full border-4 object-cover shadow-md"
                src={'data:image/png;base64,' + profileImage}
                alt="Profile picture"
                onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackImage;
                }}
            />
            <p className="font-dm-sans text-secondary-1 mt-[10px] content-center">
                {displayName}
            </p>
            <div>
                <span className="font-dm-sans text-secondary-1 mt-[10px] content-center">
                    Total Reviews: {reviewCount}
                </span>
            </div>
            <div>
                <span className="font-dm-sans text-secondary-1 mt-[10px] content-center">
                    Average Rating: {Number(averageRating.toFixed(2))}
                </span>
            </div>
        </div>
    );
};

export default ReviewProfile;
