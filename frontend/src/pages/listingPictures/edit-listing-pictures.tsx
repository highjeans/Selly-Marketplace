import ImageGrid from '@/components/ListingPicture/ImageGrid.tsx';
import Button from '@/components/common/Button.tsx';
import { useEffect, useState } from 'react';
import {
    closestCorners,
    DndContext,
    DragEndEvent,
    UniqueIdentifier,
    useSensor,
    useSensors,
    PointerSensor,
    KeyboardSensor,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import env from '@/lib/env';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth.ts';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';

function EditListingPictures() {
    const navigate = useNavigate();

    const [listingPictures, setListingPictures] = useState<ListingPicture[]>(
        []
    );
    const [originalPictures, setOriginalPictures] = useState<ListingPicture[]>(
        []
    );
    const [isSubmitting, setIsSubmitting] = useState(false);

    const params = useParams();
    const listingId = params.listingId;

    const auth = useAuth();

    const getPictures = async () => {
        const res = await fetch(
            env.VITE_API_URL + '/listing-pictures/listing/' + listingId,
            {
                method: 'GET',
            }
        );
        if (!res.ok) return;
        const gotListingPictures: ListingPicture[] = await res.json();

        // sort them by position value
        gotListingPictures.sort((a, b) => {
            return a.position - b.position;
        });

        setOriginalPictures(gotListingPictures);
        setListingPictures(gotListingPictures);
    };
    useEffect(() => {
        getPictures();
    }, []);

    const deletePicture = async (listingPicture: ListingPicture) => {
        const res = await fetch(
            env.VITE_API_URL + '/listing-pictures/' + listingPicture.id,
            {
                headers: {
                    Authorization: 'Bearer ' + auth.token,
                },
                method: 'DELETE',
            }
        );
        if (!res.ok) return;
    };

    const updatePicture = async (listingPicture: ListingPicture) => {
        const res = await fetch(
            env.VITE_API_URL + '/listing-pictures/' + listingPicture.id,
            {
                headers: {
                    Authorization: 'Bearer ' + auth.token,
                    'Content-Type': 'application/json',
                },
                method: 'PUT',
                body: JSON.stringify({
                    id: listingPicture.id,
                    picture: null,
                    position: listingPicture.position,
                }),
            }
        );
        if (!res.ok) return; // Should probably do something?
    };

    async function handleSubmit() {
        setIsSubmitting(true);
        for (let i = 0; i < originalPictures.length; i++) {
            const posVal = findCurrentById(originalPictures[i].id);
            if (posVal === -1) {
                await deletePicture(originalPictures[i]);
                console.log('You have deleted: ' + originalPictures[i].id);
            } else if (i != posVal) {
                originalPictures[i].position = posVal;
                await updatePicture(originalPictures[i]);
                console.log('You have updated: ' + originalPictures[i].id);
            }
        }

        navigate('/listings/' + listingId);
    }

    function findCurrentById(idVal: number) {
        return listingPictures.findIndex((x) => x.id === idVal);
    }

    /*function imageAdder(e: React.FormEvent<HTMLInputElement>, pos :number) {
        const file = e.currentTarget.files;
        if (file && file[0]) {
            const listingPic = {id: null, img: URL.createObjectURL(file[0]), position: pos}
            setListingPictures([...listingPictures, listingPic]);
        }
    }*/

    function imageRemover(id: UniqueIdentifier) {
        const pos = getListingPicPos(id);
        setListingPictures(listingPictures.filter((_, i) => i !== pos));
    }

    function getListingPicPos(id: UniqueIdentifier) {
        return listingPictures.findIndex(
            (listingPictures) => listingPictures.id === id
        );
    }
    // This function (and clarification of other concepts) from https://www.youtube.com/watch?v=dL5SOdgMbRY
    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (over === null) return;
        if (active.id === over.id) return;

        const originalPos = getListingPicPos(active.id);
        const newPos = getListingPicPos(over.id);

        setListingPictures(arrayMove(listingPictures, originalPos, newPos));
    }

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
            activators: [{ keyCode: 'Space' }, { keyCode: 'Enter' }],
        })
    );

    return (
        <div className="relative h-full w-full">
            <div className="flex flex-row justify-between">
                <h1 className="text-secondary-1 text-2xl font-medium">
                    Edit Listing Pictures
                </h1>
                <Button
                    variant="secondary"
                    onClick={() =>
                        navigate('/listings/' + listingId + '/upload-pictures')
                    }
                >
                    Upload Pictures
                </Button>
            </div>
            <h2 className="text-secondary-1 font-medium">
                Drag the pictures to reorder them
            </h2>

            <DndContext
                collisionDetection={closestCorners}
                onDragEnd={handleDragEnd}
                sensors={sensors}
            >
                <ImageGrid
                    listingPictures={listingPictures}
                    imageRemover={imageRemover}
                    submitting={isSubmitting}
                />
            </DndContext>

            <Link to={'/listings/' + listingId + '/pictures'}>
                <Button
                    disabled={isSubmitting}
                    variant="secondary"
                    style={{ marginRight: '10px' }}
                >
                    Cancel
                </Button>
            </Link>

            <Button disabled={isSubmitting} onClick={handleSubmit}>
                Submit
            </Button>
        </div>
    );
}

export default EditListingPictures;
