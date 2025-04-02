//ReviewForm
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';
import TextArea from '@/components/common/TextArea';
import env from '@/lib/env';
import styles from './ReviewForm.module.css';
import { useAuth } from '@/hooks/useAuth';
import { z } from 'zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

interface ReviewFormProps {
    reviewee: string;
    onClose: () => void;
}

const ZReviewFormData = z.object({
    starRating: z
        .number()
        .int('Rating must be a whole number.')
        .gte(1, 'Rating must be at least 1.')
        .lte(5, 'Rating must be at most 5.'),
    message: z.string(),
});

type ReviewFormData = z.infer<typeof ZReviewFormData>;

const ReviewForm: React.FC<ReviewFormProps> = ({ reviewee, onClose }) => {
    const { token, user } = useAuth();

    const { register, handleSubmit, clearErrors, formState } =
        useForm<ReviewFormData>({
            resolver: zodResolver(ZReviewFormData),
            defaultValues: { starRating: 1 },
            mode: 'onChange',
            reValidateMode: 'onChange',
        });

    if (token == null || user == null)
        return <p>You must be logged in to leave a review:</p>;

    const submit: SubmitHandler<ReviewFormData> = async (data) => {
        const payload: {
            reviewee: string;
            reviewer: string;
            starRating: number;
            reviewText: string;
        } = {
            reviewee: reviewee,
            reviewer: user.id,
            starRating: data.starRating,
            reviewText: data.message,
        };

        const res = await fetch(`${env.VITE_API_URL}/reviews`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            return alert('An error occurred');
        }
    };

    return (
        <div className={styles.ReviewFormContainer}>
            <form
                onSubmit={handleSubmit(submit)}
                onChange={() => clearErrors('root')}
            >
                <div className={styles.inputGroup}>
                    <Label>Rating (1 - 5): </Label>
                    <Input
                        type="number"
                        min={1}
                        max={5}
                        {...register('starRating', { valueAsNumber: true })}
                    />
                    <p>{formState.errors.starRating?.message}</p>
                </div>

                <div className={styles.inputGroup}>
                    <Label>Comment: </Label>
                    <TextArea {...register('message')} />
                    <p>{formState.errors.message?.message}</p>
                </div>

                <Button
                    className={styles.buttons}
                    type="submit"
                    disabled={!formState.isValid || formState.isSubmitting}
                >
                    Submit Review
                </Button>
                <Button
                    className={styles.button2}
                    type="button"
                    onClick={onClose}
                >
                    Return
                </Button>
            </form>
        </div>
    );
};

export default ReviewForm;
