import ImageGrid from '@/components/ListingPicture/ImageGrid.tsx';
import Button from '@/components/common/Button.tsx';
import React, { useEffect, useState } from 'react';
import {
    closestCorners,
    DndContext,
    DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    UniqueIdentifier,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import env from '@/lib/env';
import { useNavigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth.ts';
import { ListingPicture } from '@/components/ListingPicture/ListingPictureType.ts';
import { Loading } from '@/components/common/Loading.tsx';

function EditListingPictures() {
    const navigate = useNavigate();

    const [listingPictures, setListingPictures] = useState<ListingPicture[]>(
        []
    );
    const [originalPictures, setOriginalPictures] = useState<ListingPicture[]>(
        []
    );
    const [isSubmitting, setIsSubmitting] = useState(false);
    // To be used in draggable we need unique id
    // We can guarantee no images coming in have negative id, so we'll use them
    const [nextImageId, setNextImageId] = useState(-1);
    const [isLoading, setIsLoading] = useState<boolean>(true);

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
        setIsLoading(false);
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

    const createPicture = async (
        properImg: string,
        picturePosition: number
    ) => {
        const res = await fetch(
            env.VITE_API_URL + '/listing-pictures/' + listingId,
            {
                headers: {
                    Authorization: 'Bearer ' + auth.token,
                    'Content-Type': 'application/json',
                },
                method: 'POST',
                body: JSON.stringify({
                    picture: properImg,
                    position: picturePosition,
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
            } else if (i != posVal) {
                originalPictures[i].position = posVal;
                await updatePicture(originalPictures[i]);
            }
        }

        for (let i = 0; i < listingPictures.length; i++) {
            if (listingPictures[i].id < 0) {
                await createPicture(listingPictures[i].picture.toString(), i);
            }
        }

        navigate('/listings/' + listingId);
    }

    function findCurrentById(idVal: number) {
        return listingPictures.findIndex((x) => x.id === idVal);
    }

    function convertToBase64(picFile: File) {
        const reader = new FileReader();

        return new Promise((resolve) => {
            reader.readAsDataURL(picFile);

            reader.onload = () => {
                resolve(reader.result);
            };
        });
    }

    async function getImgString(pictureFile: File) {
        const b64 = (await convertToBase64(pictureFile)) as string;
        if (b64 != null) {
            return [b64.toString().split(',')[1]];
        }
        return null;
    }

    async function imageAdder(e: React.FormEvent<HTMLInputElement>) {
        const files = e.currentTarget.files;
        let newListingPics = listingPictures;
        let currImageId = nextImageId;
        if (files) {
            for (let i = 0; i < files.length; i++) {
                if (files[i] && newListingPics.length < 20) {
                    if (files[i].size > 8 * 1000 * 1024) {
                        alert('Maximum picture size allowed is 8MB');
                        break;
                    } else {
                        const newPicture = await getImgString(files[i]);
                        if (newPicture !== null) {
                            const listingPic = {
                                id: currImageId,
                                picture: newPicture,
                                position: -1,
                            };
                            currImageId--;
                            newListingPics = [...newListingPics, listingPic];
                        }
                    }
                } else {
                    break;
                }
            }
        }
        setListingPictures(newListingPics);
        setNextImageId(currImageId);
    }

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
        /*useSensor(TouchSensor, {
            activationConstraint: {
                delay: 250,
                tolerance: 5,
            },
        })*/
    );

    if (isLoading) return <Loading />;

    return (
        <div className="relative h-full w-full">
            <div className="flex flex-row justify-between">
                <h1 className="text-secondary-1 text-2xl font-medium">
                    Edit Listing Pictures
                </h1>
            </div>
            <h2 className="text-secondary-1 mb-2 font-medium">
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
                    imageAdder={imageAdder}
                    submitting={isSubmitting}
                />
            </DndContext>

            <Button
                onClick={() => navigate('/listings/' + listingId + '/pictures')}
                disabled={isSubmitting}
                variant="secondary"
                style={{ marginRight: '10px' }}
            >
                Cancel
            </Button>

            <Button disabled={isSubmitting} onClick={handleSubmit}>
                Submit
            </Button>
        </div>
    );
}

export default EditListingPictures;
