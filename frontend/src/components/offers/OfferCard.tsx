import Button from "../common/Button"
import SeperatedComponents from "../common/SeperatedComponents";
import { CircleUser } from 'lucide-react'
import { PaymentMethod } from "@/types/PaymentMethod";
import PriceInPM from "../common/PriceInPM";
import { useEffect, useRef, useState } from "react";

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

    const messageRef = useRef<HTMLParagraphElement | null>(null);
    const [isClamped, setClamped] = useState(false);

    // Check if text is clamped
    useEffect(() => {
        if (messageRef.current) {
            setClamped(messageRef.current.scrollHeight >
                messageRef.current.clientHeight)
        }
    }, [])

    const information: React.ReactNode[] = [
        // user
        <div className="flex flex-row gap-2">
            <div className="flex flex-row gap-1">
                <CircleUser className="text-secondary-1" />
                <p className="text-secondary-1 font-semibold line-clamp-1">{offer.user}</p>
            </div>
        </div>,
        <p>is clamped: {isClamped ? "yes" : "no"}</p>
    ]

    const buttonCN = "px-5 py-3 font-bold w-full";
    const contents = <div className="flex flex-row justify-between gap-6">
        <div className="flex flex-row gap-3">
            <img className="rounded-lg w-36 h-36 object-cover " src={offer.image_uri} height="200"></img>
            <div>
                <p className="text-secondary-1 text-lg font-semibold">{offer.product_name}</p>
                <PriceInPM price={offer.price} paymentMethod={PaymentMethod.CASH} />
                <p ref={messageRef} className="text-secondary-2 italic line-clamp-2 text-ellipsis ">{offer.message || "No message"}</p>
                <SeperatedComponents components={information} separator={<p className="text-secondary-1">|</p>} />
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
