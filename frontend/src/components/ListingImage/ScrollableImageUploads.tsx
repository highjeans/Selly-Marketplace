import './ListingPicture.css'
import ImageUpload from '@/components/ListingImage/ImageUpload.tsx';

function ScrollableImageUploads() {

    return (

        <div className="scrollable-area">
            {Array.from({length: 10}, (_,index) =>
                <>
                    <div key={"L"+index} style={{ padding: '15px', position: 'absolute', top: index*205}}>
                        <ImageUpload/>
                    </div>
                    <div key={"R"+index} style={{ padding: '15px', position: 'absolute', right: '0px', top: index*205}}>
                        <ImageUpload/>
                    </div>
                </>
    )}


        </div>

    );
}

export default ScrollableImageUploads;