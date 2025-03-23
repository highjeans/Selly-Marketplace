import './ListingPicture.css';

import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import SortableImage from '@/components/ListingPicture/SortableImage.tsx';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';

type ImageGridProps = {
    listingPictures: ListingPicture[];
    imageRemover: (index: number) => void;
    submitting: boolean;
};

function ImageGrid({
    listingPictures,
    imageRemover,
    submitting,
}: ImageGridProps) {
    return (
        <div
            className="flex"
            style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fit, minmax(200px, 1fr))`,
            }}
        >
            <SortableContext
                disabled={submitting}
                items={listingPictures}
                strategy={rectSortingStrategy}
            >
                {listingPictures.map((listingPicture, imageIndex) => (
                    <div key={listingPicture.id}>
                        <SortableImage
                            id={listingPicture.id}
                            picture={listingPicture.picture}
                            key={listingPicture.id}
                            removeImage={imageRemover}
                            position={imageIndex}
                            submitting={submitting}
                        />
                    </div>
                ))}
            </SortableContext>
        </div>
    );
}

export default ImageGrid;
