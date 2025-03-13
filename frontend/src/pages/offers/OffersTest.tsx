import NewOfferDialogue from '@/components/offers/NewOfferDialogue';
import { Offer, OfferCard } from '@/components/offers/OfferCard';

function OffersTest() {
    const names = ['bob', 'alice'];
    const loremipsum =
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';
    const messages = [loremipsum, ''];
    const loremwords = loremipsum.split(' ');
    return (
        <div className="flex flex-col gap-3">
            {names.map((name, ind) => {
                const word_count = min1RandInt(3);
                const product_name = [];
                for (let i = 0; i < word_count; i++) {
                    product_name.push(
                        loremwords[getRandomInt(loremwords.length)]
                    );
                }

                const offer: Offer = {
                    product_name: product_name.join(' '),
                    user: name,
                    message: messages[ind % messages.length],
                    price: getRandomFloat(1, 100),
                    // this is done to randomize each image instead giving them free cache hits
                    image_uri: `https://picsum.photos/500/${300 + ind}`,
                    // wanted_location: "Binley Rd, Binley, Coventry CV3 2TN"
                };
                return <OfferCard key={ind} offer={offer} />;
            })}
            <NewOfferDialogue
                listingName="coffee mug"
                askingPrice={100.0}
                listingID="198db5"
            />
        </div>
    );
}

function getRandomFloat(start: number, end: number) {
    const as_int = Math.floor(Math.random() * end * 100) + start * 100;

    return as_int / 100;
}

// with minimum 1
function min1RandInt(max: number) {
    return Math.max(getRandomInt(max) + 1, max);
}
function getRandomInt(max: number) {
    return Math.floor(Math.random() * max);
}

export default OffersTest;
