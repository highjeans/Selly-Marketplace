// import { zodResolver } from "@hookform/resolvers/zod";
import env from '@/lib/env';
import { z } from 'zod';
import Input from '@/components/common/Input';
import TextArea from '@/components/common/TextArea';
import Label from '@/components/common/Label';
import Button from '@/components/common/Button';
import { PaymentMethod, PMToString } from '@/lib/types/misc';
import { defClassName as priceClassName } from '@/components/common/Price';
import { FieldError, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useImperativeHandle, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Loading } from '../common/Loading';
import { Select, SelectItem } from '../common/Select';
import toast from 'react-hot-toast';
import { XIcon } from 'lucide-react';
import { buildStyles, CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { Dialog, DialogPanel, DialogBackdrop } from '@headlessui/react';

const zprice = z
    .number({ message: 'Please enter a valid number' })
    .gt(0)
    .multipleOf(0.01, 'Offer price must be a whole number of pence.');

const MAX_CHAR_COUNT = 512;
const NewOfferData = z.object({
    message: z.string().max(MAX_CHAR_COUNT, 'Message too long!'),
    price: zprice,
    paymentMethod: z.nativeEnum(PaymentMethod),
});

type TNewOfferData = z.infer<typeof NewOfferData>;

export interface NewOfferDialogueProps {
    listingName: string;
    askingPrice: number;
    listingID: string;
    isOpen: boolean;
    onClose: () => void;
}

const errorMessage = (field: FieldError | undefined): JSX.Element => {
    if (field) {
        return <p className="text-red-1 text-sm">{field.message}</p>;
    }
    return <></>;
};

const NewOfferDialogue: React.FC<NewOfferDialogueProps> = ({
    listingName,
    isOpen,
    askingPrice,
    listingID,
    onClose,
}) => {
    const { token } = useAuth();
    const askingPriceString = askingPrice.toLocaleString(undefined, {
        maximumFractionDigits: 2,
        minimumFractionDigits: 2,
    });

    const {
        register,
        handleSubmit,
        formState: { isSubmitting, isValid, errors },
        setValue,
        trigger,
        getValues,
        clearErrors,
    } = useForm<TNewOfferData>({
        resolver: zodResolver(NewOfferData),
        mode: 'onChange',
        reValidateMode: 'onChange',
        defaultValues: {
            paymentMethod: PaymentMethod.CASH,
            price: askingPrice,
            message: '',
        },
    });

    // trigger a re-render so validation is verified properly
    // Why?: Essentially this form is already valid by default however RHF
    // considers values invalid by default (see: https://github.com/orgs/react-hook-form/discussions/8147)
    // and this would mean on first render the user wouldnt just be able to submit that
    useEffect(() => {
        trigger();
    }, [trigger]);

    // prevent NaN
    const _onClose = () => {
        const price: number = getValues('price');
        if (isNaN(price)) {
            setValue('price', askingPrice);
        }
        onClose();
    };

    const submit: SubmitHandler<TNewOfferData> = async (data) => {
        toast.promise(
            // send offer
            async (): Promise<Response> => {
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
                        paymentMethod: data.paymentMethod,
                    }),
                });
                if (!res.ok) {
                    throw new Error(
                        (await res.text()) ||
                            'Failed to send offer, unkown error'
                    );
                }
                return res;
            },
            {
                loading: 'Sending offer...',
                success: 'Offer sent!',
                // TODO: proper error message
                error: (e: Error) => {
                    return e.message;
                },
            }
        );
        _onClose();
    };

    // https://react-hook-form.com/faqs#Howtosharerefusage
    const { ref, ...rest } = register('message');
    const messageRef = useRef<HTMLTextAreaElement | null>(null);
    useImperativeHandle(ref, () => messageRef.current);

    const completed_percentage = Math.min(
        (messageRef.current?.value.length || 0) / MAX_CHAR_COUNT,
        1.0
    );
    console.log('submitting: ' + isSubmitting + '\nvalid: ' + isValid);

    return (
        <Dialog open={isOpen} onClose={_onClose}>
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-[#000000] opacity-30 transition-opacity duration-300 data-[closed]:opacity-0"
            />
            <DialogPanel
                transition
                className="bg-primary-4 fixed top-1/8 left-1/2 flex h-full w-full -translate-x-1/2 flex-col rounded-xl p-4 opacity-100 transition-[opacity,scale,translate] duration-200 data-[closed]:translate-y-full data-[closed]:opacity-0 sm:left-1/2 sm:h-auto sm:w-auto data-[closed]:sm:top-1/8 data-[closed]:sm:translate-y-0 data-[closed]:sm:scale-95"
            >
                <div className="flex w-full flex-row items-center">
                    <h2 className="text-secondary-1 w-full text-lg font-semibold">
                        Offer for "{listingName}"
                    </h2>
                    <XIcon
                        className="text-secondary-1 cursor-pointer"
                        onClick={_onClose}
                    />
                </div>

                {/* this is the div for the actual content */}
                <form
                    className="flex w-full flex-col gap-1"
                    onSubmit={handleSubmit(submit)}
                    onChange={() => clearErrors('root')}
                >
                    <Label htmlFor="price">
                        Price
                        <div className="flex flex-row items-center gap-1">
                            <p className={priceClassName}>£</p>
                            <Input
                                type="text"
                                className={
                                    priceClassName +
                                    ' rounded-none border-0 bg-transparent px-0 py-0 focus:ring-0'
                                }
                                {...register('price', { valueAsNumber: true })}
                                placeholder={askingPriceString}
                                id="price"
                                onKeyDown={(e) => {
                                    if (e.key == 'Enter') {
                                        e.preventDefault();
                                        messageRef.current?.focus();
                                    }
                                }}
                            />
                        </div>
                    </Label>
                    {/* this is the editable price */}
                    {errorMessage(errors.price)}

                    <Label>
                        Payment Method
                        <Select
                            {...register('paymentMethod')}
                            id={'paymentMethod'}
                        >
                            {Object.values(PaymentMethod).map((v, k) => {
                                return (
                                    <SelectItem value={v} key={k}>
                                        {PMToString(v)}
                                    </SelectItem>
                                );
                            })}
                        </Select>
                    </Label>
                    {/*<Dropdown
                    options={PaymentMethod}
                    icons={(m) => {
                        switch (m) {
                            case 'CASH':
                                return <Coins />;
                            case 'PAYPAL':
                                return ''; 
                            default:
                                return <></>; 
                        }
                    }}
                    name="paymentMethod"
                    control={control}
                    defaultValue={PaymentMethod.CASH}
                />*/}

                    {/* error messages */}
                    {/* message*/}
                    <Label htmlFor="message">
                        Message
                        <TextArea
                            className="h-50 border-none"
                            placeholder="Message..."
                            id="message"
                            onKeyDown={(e) => {
                                if (e.key == 'Enter' && e.ctrlKey == true) {
                                    e.preventDefault();
                                    handleSubmit(submit)();
                                }
                            }}
                            {...rest}
                            ref={messageRef}
                        />
                    </Label>

                    {errorMessage(errors.message)}

                    <CircularProgressbar
                        styles={buildStyles({
                            pathColor:
                                completed_percentage < 1.0
                                    ? 'var(--color-primary-2)'
                                    : 'var(--color-red-1)',
                            trailColor: 'var(--color-primary-3)',
                        })}
                        className="!h-5 !w-5"
                        value={completed_percentage}
                        maxValue={1.0}
                        strokeWidth={20}
                    />
                    <Button
                        variant="primary"
                        className="ml-auto"
                        disabled={!isValid || isSubmitting}
                    >
                        {!isSubmitting ? 'Make Offer' : <Loading />}
                    </Button>
                </form>
            </DialogPanel>
            <DialogBackdrop className="z-999 bg-[#00000070]" />
        </Dialog>
    );
};

export default NewOfferDialogue;
