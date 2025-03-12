
import React, { useState } from 'react';
import styles from './ReviewPage.module.css';
//import { v4 as uuidv4 } from 'uuid';
import UserProfile from '../../components/reviews/ReviewProfile/ReviewProfile';
import ReviewList from '../../components/reviews/ReviewList/ReviewList';
import { ReviewItemType } from '../../components/reviews/ReviewItem/ReviewItem';
import ReviewForm from '../../components/reviews/ReviewsForm/ReviewForm';
import SearchBar from '../../components/reviews/ReviewSearch/ReviewSearch';
import Footer from  '../../components/layout/Footer';

const ReviewsPage: React.FC = () => {

    const userData = {
        name: 'sam alcott',
        age: 19,
        address: '123 teignmouth road',
    };

    //const [userData, setUserData] = useState<UserData | null>(null);
    const [reviews, setReviews] = useState<ReviewItemType[]>([]);
    const [showForm, setShowForm] = useState(false);

    /*useEffect(() => {
    getUserById(userId)
    .then((data) => {
      setUserData(data);
    })
    .catch((error) => {
      console.error('Error fetching user data:', error);
    });
}, [userId]);

     */


    const reviewee = userData.name;

    const handleNewReview = (data: {
        reviewer: string;
        reviewee: string;
        starRating: number;
        reviewText: string;
    }) => {
        const newReview: ReviewItemType = {
            //reviewId: uuidv4(),
            reviewId: Date.now().toString(),

            ...data,
        };
        setReviews((prev) => [...prev, newReview]);
        setShowForm(false);
    };

    return (
        <div>
            <div className={styles.pageWrapper}>

                <h1 className={styles.pageTitle}><a href="login">Selly Marketplace</a></h1>




                <div className={styles.reviewsPageContainer}>

                    <div className={styles.leftColumn}>
                        <UserProfile user={userData} />
                    </div>


                    <div className={styles.rightColumn}>
                        {!showForm && (
                            <button
                                className={styles.buttons}
                                onClick={() => setShowForm(true)}>
                                Leave a Review
                            </button>
                        )}

                        {showForm && (
                            <ReviewForm onSubmit={handleNewReview} initialReviewee={reviewee} onClose={() => setShowForm(false)} />
                        )}

                        <ReviewList reviews={reviews} reviewee={reviewee} />
                    </div>
                </div>
            </div>

            
        </div>
    );
};

export default ReviewsPage;