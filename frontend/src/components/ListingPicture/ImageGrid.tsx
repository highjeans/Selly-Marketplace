import './ListingPicture.css';

import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import SortableImage from '@/components/ListingPicture/SortableImage.tsx';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';
import ImageUpload from '@/components/ListingPicture/ImageUpload.tsx';

type ImageGridProps = {
    listingPictures: ListingPicture[];
    imageRemover: (index: number) => void;
    submitting: boolean;
    imageAdder: (e: React.FormEvent<HTMLInputElement>) => Promise<void>;
};

function ImageGrid({
    listingPictures,
    imageRemover,
    submitting,
    imageAdder,
}: ImageGridProps) {
    return (
        <div
            className="flex"
            style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fill, minmax(190px, 1fr))`,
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

            {listingPictures.length < 20 && (
                <ImageUpload
                    addImage={imageAdder}
                    removeImage={imageRemover}
                    imgFile={null}
                    position={-1}
                    submitting={submitting}
                    forEdit={true}
                />
            )}
        </div>
    );
}

export default ImageGrid;
