import NewOfferDialogue from '@/components/offers/NewOfferDialogue';
import OfferCard from '@/components/offers/OfferCard';
import { OfferState } from '@/lib/types/OfferDTO';
import { PaymentMethod } from '@/lib/types/misc';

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

                const offer = {
                    offerid: 'no id',
                    offerMakerid: name,
                    price: getRandomFloat(1, 100),
                    paymentMethod: PaymentMethod.CASH,
                    message: messages[ind % messages.length],
                    state: OfferState.PENDING,
                    listingPubID: 'no id',
                };
                return (
                    <>
                        <OfferCard key={ind} offer={offer} highlight="e" />
                    </>
                );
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
