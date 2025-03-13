import React from 'react';
import { PaymentMethod } from '@/types/PaymentMethod';
import Price from './Price';

interface PriceInPMProps {
    price: number;
    paymentMethod: PaymentMethod;
}

const PriceInPM: React.FC<PriceInPMProps> = ({ price, paymentMethod }) => {
    return (
        <div className="flex flex-row items-end gap-1">
            <Price price={price} />
            <p className="text-secondary-1 mb-1">in {paymentMethod}</p>
        </div>
    );
};

export default PriceInPM;
