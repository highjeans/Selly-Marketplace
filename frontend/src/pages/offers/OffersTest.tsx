import { Offer, OfferCard } from '@/components/offers/OfferCard';

function OffersTest() {
    const offer: Offer = {
        product_name: '3 gpt tokens',
        user: 'bob',
        message:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
        price: 10.0,
        image_uri: 'https://picsum.photos/150/150',
    };
    return <OfferCard offer={offer} />;
}

export default OffersTest;
