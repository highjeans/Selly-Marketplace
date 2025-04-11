import React from 'react';
import styles from './ReviewProfile.module.css';
import fallbackImage from './fallback-img.jpg';

const ReviewProfile: React.FC<{
    profileId: string;
    displayName: string;
    paymentType: string;
    bio: string;
    profileImage: string;
    reviewCount: number;
    averageRating: number | null;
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
            <p className={styles.profileText}>{displayName}</p>
            <div>
                <span className={styles.profileText}>
                    Total Reviews: {reviewCount}
                </span>
            </div>
            <p>{averageRating}</p>
        </div>
    );
};

export default ReviewProfile;
