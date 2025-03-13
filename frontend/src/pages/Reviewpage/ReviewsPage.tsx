import { useState, useEffect } from 'react';
import styles from './ReviewPage.module.css';
//import { v4 as uuidv4 } from 'uuid';
import UserProfile from '../../components/reviews/ReviewProfile/ReviewProfile';
import ReviewList from '../../components/reviews/ReviewList/ReviewList';
import { ReviewItemType } from '../../components/reviews/ReviewItem/ReviewItem';
import ReviewForm from '../../components/reviews/ReviewsForm/ReviewForm';
import SearchBar from '../../components/reviews/ReviewSearch/ReviewSearch';
import { getReviewsByReviewee } from '../../services/reviewService';
import { useParams } from 'react-router';

const ReviewsPage = () => {
    const params = useParams();
    const revieweeId = params.revieweeId!;

    const userData = {
        name: 'sam alcott',
        age: 19,
        address: '123 teignmouth road',
    };

    //const [userData, setUserData] = useState<UserData | null>(null);
    const [reviews, setReviews] = useState<ReviewItemType[]>([]);
    const [loading, setLoading] = useState(true);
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

    useEffect(() => {
        getReviewsByReviewee(revieweeId)
            .then((data) => {
                const fixedData: ReviewItemType[] = data.map((review) => ({
                    ...review,
                    reviewId: review.reviewId ?? 'default',
                    reviewee: review.reviewee.id ?? 'default',
                    reviewer: review.reviewer.id ?? 'default',
                }));
                setReviews(fixedData);
            })
            .catch(() => {
                setReviews([]);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [revieweeId]);

    if (loading) {
        return <div>Loading...</div>;
    }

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
        <div className={styles.pageWrapper}>
            <a href="login">
                <h1 className={styles.pageTitle}>Selly Marketplace</h1>
            </a>
            <SearchBar />
            <div className={styles.reviewsPageContainer}>
                <div className={styles.leftColumn}>
                    <UserProfile user={userData} />
                </div>
                <div className={styles.rightColumn}>
                    {!showForm && (
                        <button
                            className={styles.buttons}
                            onClick={() => setShowForm(true)}
                        >
                            Leave a Review
                        </button>
                    )}
                    {showForm && (
                        <ReviewForm
                            onSubmit={handleNewReview}
                            initialReviewee={reviewee}
                            onClose={() => setShowForm(false)}
                        />
                    )}
                    <ReviewList reviews={reviews} reviewee={reviewee} />
                </div>
            </div>
        </div>
    );
};

export default ReviewsPage;
