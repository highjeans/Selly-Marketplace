import React from 'react';
import styles from './ReviewProfile.module.css';
import Avatar from '@/components/common/Avatar';

const ReviewProfile: React.FC<{
    displayName: string;
    paymentType: string;
    bio: string;
    profileImage: string;
}> = ({ displayName, bio, profileImage }) => {
    return (
        <div style={{ padding: '1rem', width: '200px' }}>
            <Avatar
                data={profileImage}
                alt="Profile Picture"
                name={displayName}
                className={styles.profileimage}
            />
            <p className={styles.profileText}>{displayName}</p>
            <p className={styles.profileText}>Bio: {bio}</p>
        </div>
    );
};

export default ReviewProfile;
