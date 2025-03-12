import './ListingPicture.css';

import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import SortableImage from '@/components/ListingPicture/SortableImage.tsx';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';

type ImageGridProps = {
    listingPictures: ListingPicture[];
    imageRemover: (index: number) => void;
};

function ImageGrid({ listingPictures, imageRemover }: ImageGridProps) {
    return (
        <div
            className="flex"
            style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fit, minmax(200px, 1fr))`,
            }}
        >
            <SortableContext
                items={listingPictures}
                strategy={rectSortingStrategy}
            >
                {listingPictures.map((listingPicture) => (
                    <div key={listingPicture.id}>
                        <SortableImage
                            id={listingPicture.id}
                            picture={listingPicture.picture}
                            key={listingPicture.id}
                            removeImage={imageRemover}
                        />
                    </div>
                ))}
            </SortableContext>
        </div>
    );
}

export default ImageGrid;
