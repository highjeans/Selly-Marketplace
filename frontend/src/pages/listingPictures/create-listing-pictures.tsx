import Button from '@/components/common/Button';
import { useNavigate, useParams } from 'react-router';
import ImageUpload from '@/components/ListingPicture/ImageUpload.tsx';
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth.ts';
import env from '@/lib/env.ts';

function CreateListingPictures() {
    const navigate = useNavigate();
    const params = useParams();
    const listingId = params.listingId;
    const [listingPictures, setListingPictures] = useState<File[]>([]);
    const [numToShow, setNumToShow] = useState<number>(10);

    function imageAdder(e: React.FormEvent<HTMLInputElement>) {
        const file = e.currentTarget.files;
        if (file && file[0]) {
            setListingPictures([...listingPictures, file[0]]);

            if ([...listingPictures, file[0]].length >= 15) {
                setNumToShow(20);
            } else if ([...listingPictures, file[0]].length >= 10) {
                setNumToShow(15);
            }

        }

    }

    function imageRemover(index: number) {
        setListingPictures(listingPictures.filter((_, i) => i !== index));
    }

    const auth = useAuth();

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

    // From answer here https://stackoverflow.com/questions/71748138/how-do-i-convert-image-file-to-base64
    function convertToBase64(picFile: File) {
        const reader = new FileReader();

        return new Promise((resolve) => {
            reader.readAsDataURL(picFile);

            reader.onload = () => {
                console.log('called: ', reader);
                resolve(reader.result);
            };
        });
    }

    async function uploadImages() {
        for (let i = 0; i < listingPictures.length; i++) {
            const b64 = (await convertToBase64(listingPictures[i])) as string;
            if (b64 != null) {
                const properImg = b64.toString().split(',')[1]; // from comment in https://stackoverflow.com/questions/53129002/converting-image-to-base64-string-in-typescript
                await createPicture(properImg, i);
            }
        }

        navigate('/listings/' + listingId);
    }


    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-row justify-between gap-2">
                <h1 className="text-secondary-1 text-2xl font-bold">
                    Create Listing Pictures
                </h1>
            </div>
            <h2 className="text-secondary-1 text-xl font-bold">
                Upload up to 20 pictures
            </h2>
            <div
                className="flex justify-between gap-2"
                style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(auto-fit, minmax(175px, 1fr))`,
                }}
            >
                {Array.from({ length: 20 }, (_, index) => (
                    <>
                        { numToShow > index &&
                            <ImageUpload
                                addImage={imageAdder}
                                removeImage={imageRemover}
                                imgFile={
                                    listingPictures[index]
                                }
                                position={index}
                            />
                        }
                    </>
                ))}
            </div>

            <div className="flex flex-row gap-2">
                <Button
                    variant="secondary"
                    onClick={() =>
                        navigate('/listings/' + listingId + '/pictures')
                    }
                >
                    Go back
                </Button>
                <Button onClick={uploadImages}>Submit</Button>
            </div>

        </div>
    );
}

export default CreateListingPictures;
