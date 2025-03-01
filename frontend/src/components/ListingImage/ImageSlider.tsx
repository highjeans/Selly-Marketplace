import { useState } from "react";
import { CircleChevronLeft, CircleChevronRight } from "lucide-react";

type ImageSliderProps = {
    images : string[]
}

const chevronWidth = 50;
const chevronHeight = 50;
const mainImgHeight = "35rem"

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


    return (
        <div style={{position: "relative"}}>
            <div style={{width: "100%", height: mainImgHeight, objectFit: "cover", display: "flex", justifyContent: "center", backgroundColor: "#cbbeac"}}>
                <img src={images[listingImageIndex]} alt={""} height="35rem"/>
            </div>

            <div className="absolute top-0 h-full w-full justify-between items-center flex px-5" style={{height: mainImgHeight}}>
                <button onClick={goLeft}>
                    <CircleChevronLeft color="#1d1d1d" fill="white" width={chevronWidth} height={chevronHeight}/>
                </button>
                <button onClick={goRight}>
                    <CircleChevronRight color="#1d1d1d" fill="white" width={chevronWidth} height={chevronHeight}/>
                </button>
            </div>

            <div style={{ display: "flex", maxWidth: "8em", aspectRatio: "4:5"}}>
                {images.map((image, imageIndex) =>
                    <img key={"LImage " + imageIndex} src={image}/>
                )}
            </div>
        </div>
    )
}

export default ImageSlider