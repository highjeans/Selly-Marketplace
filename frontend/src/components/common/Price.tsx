import React from 'react';

export interface PriceProps {
    price: number;
}

const Price: React.FC<PriceProps> = ({ price }) => {
    return <p className="text-secondary-1 text-5xl font-black"> £{price}</p>;
};

export default Price;
