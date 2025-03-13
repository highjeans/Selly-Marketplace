import React from 'react';
import styles from './ReviewProfile.module.css';

const ReviewProfile: React.FC<{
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
                className={styles.profileimage}
            />
            <p className={styles.profileText}>{displayName}</p>
            <p className={styles.profileText}>Bio: {bio}</p>
        </div>
    );
};

export default ReviewProfile;
