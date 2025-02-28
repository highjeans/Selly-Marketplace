import { useState } from "react";
import { CircleChevronLeft, CircleChevronRight } from "lucide-react";

type ImageSliderProps = {
    images : string[]
}

const chevronWidth = 50;
const chevronHeight = 50;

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
        <div style={{width: "100%", height: "100%", position: "relative"}}>
            <div style={{objectFit: "contain", maxWidth: "100%", aspectRatio: "4:5"}}>
                <img src={images[listingImageIndex]} alt={""} width="1100"/>
            </div>

            <div className="absolute top-0 h-full w-full justify-between items-center flex px-5">
                <button onClick={goLeft}>
                    <CircleChevronLeft color="black" width={chevronWidth} height={chevronHeight}/>
                </button>
                <button onClick={goRight}>
                    <CircleChevronRight color="black" width={chevronWidth} height={chevronHeight}/>
                </button>
            </div>
            <div style={{ display: "flex", maxWidth: "6em", aspectRatio: "4:5"}}>
                {images.map((image, imageIndex) =>
                    <img key={"LImage " + imageIndex} src={image} />
                )}
            </div>
        </div>
    )
}

export default ImageSlider