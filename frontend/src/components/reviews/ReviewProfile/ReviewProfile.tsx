import React from 'react';
import styles from './ReviewProfile.module.css';
import profilePic from './profile.jpeg';

// Define a User interface to describe the data structure.
interface User {
    name: string;
    age: number;
    address: string;
}

// Define the props for the UserProfile component.
interface ReviewProfileProps {
    user: User;
}

const ReviewProfile: React.FC<ReviewProfileProps> = ({ user }) => {
    return (
        <div style={{ padding: '1rem', width: '200px' }}>
            <img src={profilePic} alt="Profile picture" className={styles.profileimage}/>
            <p className={styles.profileText}>{user.name}</p>
            <p className={styles.profileText}>
                Age: {user.age}
            </p>
            <p className={styles.profileText}>
                Address: {user.address}
            </p>
        </div>
    );
};

export default ReviewProfile;