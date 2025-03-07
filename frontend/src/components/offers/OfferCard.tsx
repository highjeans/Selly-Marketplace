import Button from "../common/Button"
import SeperatedComponents from "../common/SeperatedComponents";
import { CircleUser } from 'lucide-react'
import { PaymentMethod } from "@/types/PaymentMethod";
import PriceInPM from "../common/PriceInPM";
import Rating from "../common/Rating";
import ExpandingText from "../common/ExpandingText";

// not final, just a bunch of test structs
export interface Offer {
    product_name: string,
    user: string,
    message: string,
    price: number,
    image_uri: string,
}

export interface OfferCardProps {
    offer: Offer,
}

export const OfferCard: React.FC<OfferCardProps> = ({ offer }): React.ReactNode => {
    const container = ((content: React.ReactNode): React.ReactNode => {
        return <div className="bg-primary-3 rounded-lg px-3 py-3">{content}</div>
    });



    const iconsSize = "h-5 w-5";
    const information: React.ReactNode[] = [
        // user
        <div className="flex flex-row gap-1 items-center">
            <CircleUser className={"text-secondary-1 " + iconsSize} />
            <p className="text-secondary-1 font-semibold line-clamp-1">{offer.user}</p>
        </div>,
        <Rating rating={3} starClassName={iconsSize} />,
    ]


    const buttonCN = "px-5 py-3 font-bold w-full";
    const contents =
        <div className="flex flex-row justify-between gap-6">
            <div className="flex flex-row gap-3">
                <img className="rounded-lg w-36 h-36 object-cover " src={offer.image_uri} height="200"></img>
                <div>
                    <p className="text-secondary-1 text-lg font-semibold">{offer.product_name}</p>
                    <PriceInPM price={offer.price} paymentMethod={PaymentMethod.CASH} />
                    <ExpandingText text={offer.message || "No message"} />
                    <SeperatedComponents components={information} separator={<p className="text-secondary-1">|</p>} className="items-center" />
                </div>
            </div>
            <div className="flex flex-col gap-1 min-w-40 justify-between">
                <Button variant="primary" className={buttonCN} >Accept</Button>
                <Button variant="tertiary" className={buttonCN} >Counter</Button>
                <Button variant="secondary" className={buttonCN}>Decline</Button>
            </div>
        </div >;
    return (container(contents));
}


export default OfferCard;
