import { useState } from "react";
import { CircleChevronLeft, CircleChevronRight } from "lucide-react";
import './ListingPicture.css'

type ImageSliderProps = {
    images : string[]
}

const mainImgHeight = "35rem";
const bottomImageWidth = 8;
const maxImagesAcrossBottom = 7;
const pictureMargins = 0.6;

export function ImageSlider({images} : ImageSliderProps) {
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
                setFirstVisibleImageIndex(finalImage - (maxImagesAcrossBottom - 1));
            }
        } else {
            // Otherwise move 1 image to the left
            const leftIndex = (listingImageIndex - 1);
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
        } else if (rightIndex > firstVisibleImageIndex + (maxImagesAcrossBottom - 1)) {
            setFirstVisibleImageIndex(firstVisibleImageIndex+1);
        }
    }

    // For selecting an image by pressing that image
    function selectImage(index: number) {
        setListingImageIndex(index);
        if (index > firstVisibleImageIndex + (maxImagesAcrossBottom - 1)) {
            setFirstVisibleImageIndex(firstVisibleImageIndex+1);
        }
    }

    // For flicking through the images across the bottom
    function goLeftBottomImages() {
        if (firstVisibleImageIndex === 0 || firstVisibleImageIndex < maxImagesAcrossBottom) {
            setFirstVisibleImageIndex(0);
        } else {
            setFirstVisibleImageIndex(firstVisibleImageIndex - 7);
        }
    }

    function goRightBottomImages() {
        const finalImage = images.length - 1;
        if (firstVisibleImageIndex < (finalImage - 6)) {
            setFirstVisibleImageIndex(firstVisibleImageIndex + 7);
        }
    }

    return (
        <div style={{position: "relative"}}>
            <div style={{width: "100%", height: mainImgHeight, display: "flex", justifyContent: "center", backgroundColor: "#cbbeac", marginBottom: `${pictureMargins}em`}}>
                <img src={images[listingImageIndex]} alt={""} height={mainImgHeight}/>
            </div>

            <div className="absolute top-0 h-full w-full justify-between items-center flex px-8" style={{height: mainImgHeight}}>
                <button onClick={goLeft}>
                    <CircleChevronLeft className="chevron fill-light-gray-1 hover:fill-secondary-5"/>
                </button>
                <button onClick={goRight}>
                    <CircleChevronRight className="chevron fill-light-gray-1 hover:fill-secondary-5"/>
                </button>
            </div>

            <div style={{width: "100%", overflow: "hidden", position: "relative"}}>
                <div style={{ display: "flex", maxWidth: `${bottomImageWidth}em`}}>
                    {images.map((image, imageIndex) =>
                        <img className="bottom-image transition duration-200 ease-in-out hover:scale-105" key={"LImage " + imageIndex} onClick={() => selectImage(imageIndex)} src={image} alt={""} style={{translate: `${-(bottomImageWidth + pictureMargins) * firstVisibleImageIndex}em`}}/>
                    )}
                </div>

                {images.length >= maxImagesAcrossBottom &&
                    <>
                        <button onClick={goLeftBottomImages} style={{ position: 'absolute', top: '40%', left: '0px' }}>
                            <CircleChevronLeft className="chevron fill-light-gray-1 hover:fill-secondary-5" />
                        </button>
                        <button onClick={goRightBottomImages}
                                style={{ position: 'absolute', top: '40%', right: '0px' }}>
                            <CircleChevronRight className="chevron fill-light-gray-1 hover:fill-secondary-5"/>
                        </button>
                    </>}
            </div>
        </div>
    )
}

export default ImageSlider