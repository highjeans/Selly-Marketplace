import React from 'react';

export interface PriceProps {
    price: number;
}
export const defClassName = 'text-secondary-1 text-5xl font-black';

const Price: React.FC<PriceProps> = ({ price }) => {
    return <p className={defClassName}> £{price}</p>;
};

export default Price;
