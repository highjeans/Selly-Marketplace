import React from 'react';

export interface PriceProps {
    price: number;
}
export const defClassName = 'text-secondary-1 text-3xl font-black';

const Price: React.FC<PriceProps> = ({ price }) => {
    return (
        <p className={defClassName}>
            {' '}
            £
            {price.toLocaleString(undefined, {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2,
            })}
        </p>
    );
};

export default Price;
