import { useState } from "react";
import { CircleChevronLeft, CircleChevronRight } from "lucide-react";

type ImageSliderProps = {
    images : string[]
}

const chevronWidth = 50;
const chevronHeight = 50;
const mainImgHeight = "35rem";
const bottomImageWidth = 8;
const maxImagesAcrossBottom = 8;
const pictureMargins = 0.6;

export function ImageSlider({images} : ImageSliderProps) {
    const [listingImageIndex, setListingImageIndex] = useState(0);

    function goLeft() {
        if (listingImageIndex === 0) {
            const finalImage = images.length - 1;
            setListingImageIndex(finalImage)
        } else {
            const leftIndex = (listingImageIndex - 1);
            setListingImageIndex(leftIndex);
        }
    }

    function goRight() {
        const rightIndex = (listingImageIndex + 1) % images.length;
        setListingImageIndex(rightIndex);
    }

    function selectImage(index: number) {
        setListingImageIndex(index);
    }

    return (
        <div style={{position: "relative"}}>
            <div style={{width: "100%", height: mainImgHeight, display: "flex", justifyContent: "center", backgroundColor: "#cbbeac", marginBottom: `${pictureMargins}em`}}>
                <img src={images[listingImageIndex]} alt={""} height={mainImgHeight}/>
            </div>

            <div className="absolute top-0 h-full w-full justify-between items-center flex px-8" style={{height: mainImgHeight}}>
                <button onClick={goLeft}>
                    <CircleChevronLeft color="#1d1d1d" fill="white" width={chevronWidth} height={chevronHeight}/>
                </button>
                <button onClick={goRight}>
                    <CircleChevronRight color="#1d1d1d" fill="white" width={chevronWidth} height={chevronHeight}/>
                </button>
            </div>

            <div style={{width: "100%", overflow: "hidden", position: "relative"}}>
                <div style={{ display: "flex", maxWidth: `${bottomImageWidth}em`}}>
                    {images.map((image, imageIndex) =>
                        <img key={"LImage " + imageIndex} onClick={() => selectImage(imageIndex)} src={image} alt={""} style={{translate: `${-(bottomImageWidth + pictureMargins) * 0}em`, marginRight: "0.6em"}}/>
                    )}
                </div>

                <button onClick={goLeft} style={{position: "absolute", top: "40%", left: "0px"}}>
                    {images.length >= maxImagesAcrossBottom && <CircleChevronLeft color="#1d1d1d" fill="white" width={chevronWidth} height={chevronHeight} />}
                </button>
                <button onClick={goRight} style={{position: "absolute", top: "40%", right: "0px"}}>
                    {images.length >= maxImagesAcrossBottom &&  <CircleChevronRight color="#1d1d1d" fill="white" width={chevronWidth} height={chevronHeight} />}
                </button>
            </div>
        </div>
    )
}

export default ImageSlider