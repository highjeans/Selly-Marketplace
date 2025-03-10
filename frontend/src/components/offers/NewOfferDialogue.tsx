// import { zodResolver } from "@hookform/resolvers/zod";
import { z } from 'zod';
import Input from '../common/Input';
import TextArea from '../common/TextArea';
import { PaymentMethod } from '@/types/PaymentMethod';
import React, { useState } from 'react';
import { defClassName as priceClassName } from '../common/Price';
import PaymentMethodMenu from '../common/PaymentMethodMenu';

const zprice = z.number().gt(0).int();

const NewOfferData = z.object({
    message: z.string().max(512),
    price: zprice,
    paymentMethod: z.nativeEnum(PaymentMethod),
});

type TNewOfferData = z.infer<typeof NewOfferData>;

export interface NewOfferDialogueProps {
    listingName: string;
    askingPrice: number;
    listingID: string;
}

const NewOfferDialogue: React.FC<NewOfferDialogueProps> = ({
    listingName,
    askingPrice,
    listingID,
}) => {
    const askingPriceString = askingPrice.toLocaleString(undefined, {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
    });
    const [price, setPrice] = useState(askingPrice);
    const [paymentMethod, setPaymentMethod] = useState(PaymentMethod.CASH);
    const isValid = zprice.safeParse(price).success;

    return (
        <div className="bg-primary-4 flex flex-col items-center rounded-lg border px-4 py-4">
            <p className="text-secondary-1 text-lg font-semibold">
                Offer for "{listingName}"
            </p>

            {/* this is the div for the actual content */}
            <div className="flex w-full flex-col gap-1">
                {/* this is the editable price */}
                <div className="flex flex-row items-center gap-1">
                    <p className={priceClassName}>£</p>
                    <Input
                        className={
                            priceClassName +
                            ' rounded-none border-0 bg-transparent px-0 py-0 focus:ring-0'
                        }
                        // value={price}
                        onChange={(e) => {
                            if (e.target.value == '') {
                                setPrice(askingPrice);
                            } else {
                                // this is multiplied by a 100 so that zod checks if it is an int as we only want 2 decimal places
                                setPrice(
                                    Number.parseFloat(e.target.value) * 100.0
                                );
                            }
                        }}
                        placeholder={askingPriceString}
                    />
                </div>
                <div className="text-secondary-1 font-medium">
                    {'in {payment Method drop down}'}
                </div>
                {/* error messages */}
                <div className={isValid ? 'hidden' : ''}>Invalid price</div>
                {/* message*/}
                <TextArea className="border-none" placeholder="Message..." />
            </div>
        </div>
    );
};

export default NewOfferDialogue;
