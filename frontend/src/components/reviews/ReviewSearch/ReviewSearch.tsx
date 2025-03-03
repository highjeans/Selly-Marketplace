import React from 'react';
import styles from './ReviewSearch.module.css'

const SearchBar: React.FC = () => {
    return (
        <div className={styles.inputGroup}>
            <input type="text" placeholder="Search..." />
        </div>
    );
};

export default SearchBar;