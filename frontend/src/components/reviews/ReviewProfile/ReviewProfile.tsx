import React from 'react';
import styles from './ReviewProfile.module.css';
import fallbackImage from './fallback-img.jpg';


const ReviewProfile: React.FC<{
    profileId: string;
    displayName: string;
    paymentType: string;
    bio: string;
    profileImage: string;
}> = ({ displayName, bio, profileImage }) => {
    return (
        <div style={{ padding: '1rem', width: '200px' }}>

            <img
                src={'data:image/png;base64,' + profileImage}
                alt="Profile picture"
                onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = fallbackImage;
                }}
                className={styles.profileImage}
            />
            <p className={styles.profileText}>{displayName}</p>
            <p className={styles.profileText}>Bio: {bio}</p>
        </div>
    );
};

export default ReviewProfile;
