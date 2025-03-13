import Button from '@/components/common/Button';
import ScrollableImageUploads from '@/components/ListingPicture/ScrollableImageUploads.tsx';
import { useNavigate, useParams } from 'react-router';

function CreateListingPictures() {
    const navigate = useNavigate();
    const params = useParams();
    const listingId = params.listingId;

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row justify-between gap-2">
                <h1 className="text-secondary-1 text-2xl font-bold">
                    Create Listing Pictures
                </h1>
                <Button
                    variant="secondary"
                    onClick={() =>
                        navigate('/listings/' + listingId + '/pictures')
                    }
                >
                    Go back
                </Button>
            </div>
            <ScrollableImageUploads />
        </div>
    );
}

export default CreateListingPictures;
