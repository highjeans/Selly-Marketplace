import './ListingPicture.css';
import ImageUpload from '@/components/ListingPicture/ImageUpload.tsx';
import React, { useState } from 'react';
import env from '@/lib/env.ts';
import { useAuth } from '@/hooks/useAuth.ts';
import Button from '@/components/common/Button.tsx';
import { useNavigate, useParams } from 'react-router';

function ImageGrid() {
    const navigate = useNavigate();
    const [listingPictures, setListingPictures] = useState<File[]>([]);

    const params = useParams();
    const listingId = params.listingId;

    function imageAdder(e: React.FormEvent<HTMLInputElement>) {
        const file = e.currentTarget.files;
        if (file && file[0]) {
            setListingPictures([...listingPictures, file[0]]);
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
            <div className="scrollable-area">
                {Array.from({ length: 10 }, (_, index) => (
                    <>
                        <div
                            key={'L' + index}
                            style={{
                                padding: '3%',
                                position: 'absolute',
                                top: index * 205,
                            }}
                        >
                            <ImageUpload
                                addImage={imageAdder}
                                removeImage={imageRemover}
                                imgFile={
                                    index * 2 > listingPictures.length
                                        ? null
                                        : listingPictures[index * 2]
                                }
                                position={index * 2}
                            />
                        </div>
                        <div
                            key={'R' + index}
                            style={{
                                padding: '3%',
                                position: 'absolute',
                                right: '0px',
                                top: index * 205,
                            }}
                        >
                            <ImageUpload
                                addImage={imageAdder}
                                removeImage={imageRemover}
                                imgFile={
                                    1 + index * 2 > listingPictures.length
                                        ? null
                                        : listingPictures[1 + index * 2]
                                }
                                position={index * 2 + 1}
                            />
                        </div>
                    </>
                ))}
            </div>
            <Button onClick={uploadImages}>Submit</Button>
        </div>
    );
}

export default ImageGrid;
