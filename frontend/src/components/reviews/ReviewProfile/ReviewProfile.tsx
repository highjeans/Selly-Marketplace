import React from 'react';
import styles from './ReviewProfile.module.css';
import fallbackImage from './fallback-img.jpg';
import ReviewCount from '../ReviewCount';

const ReviewProfile: React.FC<{
    profileId: string;
    displayName: string;
    paymentType: string;
    bio: string;
    profileImage: string;
}> = ({ displayName, profileImage, profileId }) => {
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
                <span className={styles.profileText}>Total Reviews:</span>{' '}
                <ReviewCount reviewee={profileId} />
            </div>
        </div>
    );
};

export default ReviewProfile;
