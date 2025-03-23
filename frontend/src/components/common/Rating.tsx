import { Star } from 'lucide-react';
import React from 'react';
import { twMerge } from 'tailwind-merge';

// Ratings are currently measured from 1-5
export interface RatingProps {
    rating: number; // int
    className?: string;
    // this should be a tailwing css color e.g. primary-1
    color?: string;
    starClassName?: string;
    size?: number;
}
const Rating: React.FC<RatingProps> = ({
    rating,
    className,
    color = 'secondary-1',
    size = 24,
    starClassName = '',
    ...props
}): React.ReactNode => {
    const sClassName = twMerge('text-' + color, starClassName);
    const filledStar = (k: number) => (
        <Star
            className={sClassName}
            fill={'var(--color-' + color + ')'}
            size={size}
            key={k}
            aria-label="filled star"
        />
    );
    const unfilledStar = (k: number) => (
        <Star
            className={sClassName}
            size={size}
            key={k}
            aria-label="empty star"
        />
    );

    const filledCount = Math.min(Math.floor(rating), 5);
    const unfilledCount = 5 - filledCount;

    const ratingStars: React.ReactNode[] = new Array(5);

    // add filled stars
    for (let i = 0; i < filledCount; i++) {
        ratingStars.push(filledStar(i));
    }
    // rest should be unfilled
    for (let i = 0; i < unfilledCount; i++) {
        ratingStars.push(unfilledStar(i + filledCount));
    }

    return (
        <div
            {...props}
            className={twMerge('text-secondary-1 flex flex-row', className)}
        >
            {' '}
            {ratingStars}
        </div>
    );
};

export default Rating;
