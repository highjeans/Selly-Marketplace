import { useEffect, useRef, useState } from 'react';
import { CircleChevronLeft, CircleChevronRight } from 'lucide-react';
import './ListingPicture.css';
import { Button } from '@headlessui/react';
import { useSwipeable } from 'react-swipeable';
import { useTheme } from '@/hooks/useTheme';

type ImageSliderProps = {
    images: string[];
};

const mainImgHeight = '35rem';
const bottomImageWidth = 10.5;
const pictureMargins = 0.5;

// Some ideas present here were inspired by this video: https://www.youtube.com/watch?v=Kx8XlKRBZx8
// Code from the video: https://github.com/WebDevSimplified/react-image-slider/blob/main/src/ImageSlider.tsx
export function ImageSlider({ images }: ImageSliderProps) {
    const [listingImageIndex, setListingImageIndex] = useState(0);
    const [firstVisibleImageIndex, setFirstVisibleImageIndex] = useState(0);
    const [maxImagesAcrossBottom, setMaxImagesAcrossBottom] = useState(0);
    const [onPhoneScreen, setOnPhoneScreen] = useState(false);

    const sizesRef = useRef<HTMLDivElement>(null);
    const { mode: theme } = useTheme();

    useEffect(() => {
        if (!sizesRef.current) {
            return;
        }

        const resizeObserver = new ResizeObserver(() => {
            if (sizesRef.current !== null) {
                const width = sizesRef.current.clientWidth;

                const imgNum =
                    Math.floor((width * 0.0625) / bottomImageWidth) - 1;

                if (imgNum !== maxImagesAcrossBottom) {
                    setMaxImagesAcrossBottom(imgNum);
                }

                if (width < 700) {
                    setOnPhoneScreen(true);
                } else {
                    setOnPhoneScreen(false);
                    const myDiv = document.getElementById('scrollable-div');
                    if (myDiv) {
                        myDiv.scrollLeft = 0;
                    }
                }
            }
        });

        resizeObserver.observe(sizesRef.current);

        return () => {
            resizeObserver.disconnect();
        };
    }, [sizesRef.current]);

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

    const handlers = useSwipeable({
        onSwipedLeft: () => goRight(),
        onSwipedRight: () => goLeft(),
        swipeDuration: 500,
        preventScrollOnSwipe: true,
        trackMouse: true,
    });

    return (
        <div style={{ position: 'relative' }}>
            <div
                style={{
                    width: '100%',
                    height: mainImgHeight,
                    display: 'flex',
                    justifyContent: 'center',
                    backgroundColor: 'var(--color-secondary-4)',
                    marginBottom: `${pictureMargins}rem`,
                    borderRadius: '20px',
                    overflow: 'hidden',
                }}
            >
                <img
                    className="h-full w-full object-contain"
                    src={images[listingImageIndex]}
                    alt={
                        listingImageIndex === 0
                            ? 'Main picture'
                            : 'Picture ' + listingImageIndex
                    }
                    style={{ maxWidth: onPhoneScreen ? '100%' : '80%' }}
                />
            </div>

            <div
                className="absolute top-0 flex w-full items-center justify-between px-8"
                style={{ height: mainImgHeight }}
                {...handlers}
            >
                {!onPhoneScreen && (
                    <>
                        <button
                            onClick={goLeft}
                            aria-label="Go to the Left Picture"
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowLeft') {
                                    goLeft();
                                } else if (e.key === 'ArrowRight') {
                                    goRight();
                                }
                            }}
                        >
                            <CircleChevronLeft className="chevron hc-thinbutton" />
                        </button>
                        <button
                            onClick={goRight}
                            aria-label="Go to the Right Picture"
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowLeft') {
                                    goLeft();
                                } else if (e.key === 'ArrowRight') {
                                    goRight();
                                }
                            }}
                        >
                            <CircleChevronRight className="chevron hc-thinbutton" />
                        </button>
                    </>
                )}
            </div>

            <div
                id="scrollable-div"
                ref={sizesRef}
                className="relative"
                style={{
                    width: '100%',
                    overflowX: onPhoneScreen ? 'auto' : 'hidden',
                }}
            >
                <div
                    className="flex overflow-x-hidden"
                    style={{
                        width: `${images.length * (bottomImageWidth + pictureMargins)}rem`,
                        height: '170px',
                    }}
                >
                    {images.map((image, imageIndex) => (
                        <Button
                            key={imageIndex}
                            disabled={
                                !(
                                    onPhoneScreen ||
                                    (imageIndex >= firstVisibleImageIndex &&
                                        imageIndex <=
                                            firstVisibleImageIndex +
                                                maxImagesAcrossBottom)
                                )
                            }
                            aria-hidden={
                                !(
                                    onPhoneScreen ||
                                    (imageIndex >= firstVisibleImageIndex &&
                                        imageIndex <=
                                            firstVisibleImageIndex +
                                                maxImagesAcrossBottom)
                                )
                            }
                            aria-label={
                                imageIndex === 0
                                    ? 'Select main picture'
                                    : 'Select picture ' + imageIndex
                            }
                            className="bottom-image-btn"
                            onClick={() => selectImage(imageIndex)}
                            style={{
                                width: `${bottomImageWidth}rem`,
                                translate: onPhoneScreen
                                    ? ''
                                    : `${-(bottomImageWidth + pictureMargins) * firstVisibleImageIndex}rem`,
                                marginRight: `${pictureMargins}rem`,
                            }}
                        >
                            <img
                                className="h-full w-full object-contain"
                                key={'LImage ' + imageIndex}
                                src={image}
                                alt={
                                    imageIndex === 0
                                        ? 'Main picture'
                                        : 'Picture ' + imageIndex
                                }
                                style={{
                                    maxWidth: '100%',
                                    borderRadius: '8px',
                                    border:
                                        imageIndex === listingImageIndex
                                            ? `${theme === 'normal' ? 'var(--color-secondary-1)' : '#ffffff'} solid 3px`
                                            : 'none',
                                    backgroundColor: 'var(--color-secondary-4)',
                                }}
                            />
                        </Button>
                    ))}
                </div>

                {images.length >= maxImagesAcrossBottom && !onPhoneScreen && (
                    <>
                        <button
                            aria-label="Left"
                            aria-description="Go left to the last set of pictures"
                            disabled={firstVisibleImageIndex === 0}
                            onClick={goLeftBottomImages}
                            style={{
                                position: 'absolute',
                                top: '40%',
                                left: '0px',
                            }}
                        >
                            <CircleChevronLeft className="chevron hc-thinbutton" />
                        </button>
                        <button
                            aria-label="Right"
                            aria-description="Go right to the next set of pictures"
                            onClick={goRightBottomImages}
                            style={{
                                position: 'absolute',
                                top: '40%',
                                right: '0px',
                            }}
                        >
                            <CircleChevronRight className="chevron hc-thinbutton" />
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

export default ImageSlider;
