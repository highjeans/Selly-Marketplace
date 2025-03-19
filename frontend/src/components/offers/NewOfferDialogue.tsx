// import { zodResolver } from "@hookform/resolvers/zod";
import env from '@/lib/env';
import { z } from 'zod';
import Input from '@/components/common/Input';
import TextArea from '@/components/common/TextArea';
import Label from '@/components/common/Label';
import Button from '@/components/common/Button';
import { PaymentMethod } from '@/types/PaymentMethod';
import { defClassName as priceClassName } from '@/components/common/Price';
import { Dropdown } from '@/components/common/Dropdown';
import { Coins, Loader2 } from 'lucide-react';
import { FieldError, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useImperativeHandle, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';

const zprice = z
    .number({ message: 'Please enter a valid number' })
    .gt(0)
    .multipleOf(0.01, 'Offer price must be a whole number of pence.');

const NewOfferData = z.object({
    message: z.string().max(512, 'Message too long!'),
    price: zprice,
    paymentMethod: z.nativeEnum(PaymentMethod),
});

type TNewOfferData = z.infer<typeof NewOfferData>;

export interface NewOfferDialogueProps {
    listingName: string;
    askingPrice: number;
    listingID: string;
}

const errorMessage = (field: FieldError | undefined): JSX.Element => {
    if (field) {
        return <p className="text-red-1 text-sm">{field.message}</p>;
    }
    return <></>;
};

const NewOfferDialogue: React.FC<NewOfferDialogueProps> = ({
    listingName,
    askingPrice,
    listingID,
}) => {
    const { token } = useAuth();
    const askingPriceString = askingPrice.toLocaleString(undefined, {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
    });
    /* const [price, setPrice] = useState(askingPrice);
    const [paymentMethod, setPaymentMethod] = useState(PaymentMethod.CASH);
    const isValid = zprice.safeParse(price).success; */

    const {
        register,
        handleSubmit,
        control,
        formState: { isSubmitting, isDirty, isValid, errors },
        clearErrors,
    } = useForm<TNewOfferData>({
        resolver: zodResolver(NewOfferData),
        mode: 'onChange',
        reValidateMode: 'onChange',
    });

    const submit: SubmitHandler<TNewOfferData> = async (data) => {
        const res = await fetch(env.VITE_API_URL + '/offer/create', {
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
            },
            method: 'POST',
            body: JSON.stringify({
                // prevent additional whitespaces from appearing inside the message
                message: data.message.trim(),
                listingPubID: listingID,
                price: data.price,
                // TODO: ensure this is converted to a string
                paymentMethod: data.paymentMethod,
            }),
        });

        console.log(res);
    };

    // https://react-hook-form.com/faqs#Howtosharerefusage
    const { ref, ...rest } = register('message');
    const messageRef = useRef<HTMLTextAreaElement | null>(null);
    useImperativeHandle(ref, () => messageRef.current);

    return (
        <div className="bg-primary-4 flex flex-col items-center rounded-lg border px-4 py-4">
            <p className="text-secondary-1 text-lg font-semibold">
                Offer for "{listingName}"
            </p>

            {/* this is the div for the actual content */}
            <form
                className="flex w-full flex-col gap-1"
                onSubmit={handleSubmit(submit)}
                onChange={() => clearErrors('root')}
            >
                {/* this is the editable price */}
                <div className="flex flex-row items-center gap-1">
                    <Label className={priceClassName} htmlFor="price">
                        £
                    </Label>
                    <Input
                        type="text"
                        className={
                            priceClassName +
                            ' rounded-none border-0 bg-transparent px-0 py-0 focus:ring-0'
                        }
                        {...register('price', { valueAsNumber: true })}
                        placeholder={askingPriceString}
                        onKeyDown={(e) => {
                            if (e.key == 'Enter') {
                                e.preventDefault();
                                messageRef.current?.focus();
                            }
                        }}
                    />
                </div>
                {errorMessage(errors.price)}

                <Dropdown
                    options={PaymentMethod}
                    icons={(m) => {
                        switch (m) {
                            case 'CASH':
                                return <Coins />;
                            case 'PAYPAL':
                                return ''; /* <img src='https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg' /> */
                            default:
                                return <></>; /* No icon */
                        }
                    }}
                    name="paymentMethod"
                    control={control}
                    defaultValue={PaymentMethod.CASH}
                />

                {/* error messages */}
                {/* message*/}
                <Label htmlFor="message">Message</Label>
                <TextArea
                    className="h-50 border-none"
                    placeholder="Message..."
                    onKeyDown={(e) => {
                        if (e.key == 'Enter' && e.ctrlKey == true) {
                            e.preventDefault();
                            // TODO: make sure this is the right way to do it
                            handleSubmit(submit)();
                        }
                    }}
                    {...rest}
                    ref={messageRef}
                />
                {errorMessage(errors.message)}

                <Button
                    variant="primary"
                    className="ml-auto"
                    disabled={!isValid || isSubmitting}
                >
                    {!isSubmitting ? (
                        'Make Offer'
                    ) : (
                        <Loader2 className="animate-spin" />
                    )}
                </Button>
            </form>
        </div>
    );
};

export default NewOfferDialogue;
