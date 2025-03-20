import { useState } from 'react';
import { CircleChevronLeft, CircleChevronRight } from 'lucide-react';
import './ListingPicture.css';

type ImageSliderProps = {
    images: string[];
};

const mainImgHeight = '35rem';
const bottomImageWidth = 10.5;
const maxImagesAcrossBottom = 5; // Needs reworking to work on other screen sizes
// Currently pressing through the bottom images always moves 5 images across - not good for small screens
// Good idea to get feedback, maybe users would just like a scroll bar and this isn't really worth pursuing
const pictureMargins = 0.6;

// Some ideas present here were inspired by this video: https://www.youtube.com/watch?v=Kx8XlKRBZx8
// Code from the video: https://github.com/WebDevSimplified/react-image-slider/blob/main/src/ImageSlider.tsx
// Most key was it gave the idea of having listingImageIndex as state, and how that could be handled with functions
// As well as the ability to map the images, and what translate does
export function ImageSlider({ images }: ImageSliderProps) {
    const [listingImageIndex, setListingImageIndex] = useState(0);
    const [firstVisibleImageIndex, setFirstVisibleImageIndex] = useState(0);

    function goLeft() {
        if (listingImageIndex === 0) {
            // If we are at the first image and go left we end up at the final image
            const finalImage = images.length - 1;
            setListingImageIndex(finalImage);

            const newIndex = finalImage - (maxImagesAcrossBottom - 1);
            if (newIndex < 0) {
                setFirstVisibleImageIndex(0);
            } else {
                setFirstVisibleImageIndex(
                    finalImage - (maxImagesAcrossBottom - 1)
                );
            }
        } else {
            // Otherwise move 1 image to the left
            const leftIndex = listingImageIndex - 1;
            setListingImageIndex(leftIndex);
            if (firstVisibleImageIndex > leftIndex) {
                setFirstVisibleImageIndex(leftIndex);
            }
        }
    }

    function goRight() {
        const rightIndex = (listingImageIndex + 1) % images.length;
        setListingImageIndex(rightIndex);
        if (rightIndex === 0) {
            setFirstVisibleImageIndex(0);
        } else if (
            rightIndex >
            firstVisibleImageIndex + (maxImagesAcrossBottom - 1)
        ) {
            setFirstVisibleImageIndex(firstVisibleImageIndex + 1);
        }
    }

    // For selecting an image by pressing that image
    function selectImage(index: number) {
        setListingImageIndex(index);
        if (index > firstVisibleImageIndex + (maxImagesAcrossBottom - 1)) {
            setFirstVisibleImageIndex(firstVisibleImageIndex + 1);
        }
    }

    // For flicking through the images across the bottom
    function goLeftBottomImages() {
        if (
            firstVisibleImageIndex === 0 ||
            firstVisibleImageIndex < maxImagesAcrossBottom
        ) {
            setFirstVisibleImageIndex(0);
        } else {
            setFirstVisibleImageIndex(
                firstVisibleImageIndex - maxImagesAcrossBottom
            );
        }
    }

    function goRightBottomImages() {
        const finalImage = images.length - 1;
        if (
            firstVisibleImageIndex + maxImagesAcrossBottom >
            finalImage - (maxImagesAcrossBottom - 1)
        ) {
            setFirstVisibleImageIndex(finalImage - (maxImagesAcrossBottom - 1));
        } else {
            setFirstVisibleImageIndex(
                firstVisibleImageIndex + maxImagesAcrossBottom
            );
        }
    }

    return (
        <div style={{ position: 'relative' }}>
            <div
                style={{
                    width: '100%',
                    height: mainImgHeight,
                    display: 'flex',
                    justifyContent: 'center',
                    backgroundColor: '#cbbeac',
                    marginBottom: `${pictureMargins}em`,
                    borderRadius: '20px',
                }}
            >
                <img
                    src={images[listingImageIndex]}
                    alt={''}
                    style={{ maxWidth: '80%' }}
                />
            </div>

            <div
                className="absolute top-0 flex w-full items-center justify-between px-8"
                style={{ height: mainImgHeight }}
            >
                <button onClick={goLeft} className="hidden sm:block">
                    <CircleChevronLeft className="chevron fill-light-gray-1 hover:fill-secondary-4" />
                </button>
                <button onClick={goRight}>
                    <CircleChevronRight className="chevron fill-light-gray-1 hover:fill-secondary-4" />
                </button>
            </div>

            <div
                style={{
                    width: '100%',
                    overflow: 'hidden',
                    position: 'relative',
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        width: `${bottomImageWidth}em`,
                        height: '170px',
                    }}
                >
                    {images.map((image, imageIndex) => (
                        <img
                            className="bottom-image"
                            key={'LImage ' + imageIndex}
                            onClick={() => selectImage(imageIndex)}
                            src={image}
                            alt={''}
                            style={{
                                translate: `${-(bottomImageWidth + pictureMargins) * firstVisibleImageIndex}em`,
                                borderRadius: '8px',
                                border:
                                    imageIndex === listingImageIndex
                                        ? '#1d1d1d solid 3px'
                                        : 'none',
                            }}
                        />
                    ))}
                </div>

                {images.length >= maxImagesAcrossBottom && (
                    <>
                        <button
                            onClick={goLeftBottomImages}
                            style={{
                                position: 'absolute',
                                top: '40%',
                                left: '0px',
                            }}
                        >
                            <CircleChevronLeft className="chevron fill-light-gray-1 hover:fill-secondary-4" />
                        </button>
                        <button
                            onClick={goRightBottomImages}
                            style={{
                                position: 'absolute',
                                top: '40%',
                                right: '0px',
                            }}
                        >
                            <CircleChevronRight className="chevron fill-light-gray-1 hover:fill-secondary-4" />
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

export default ImageSlider;
