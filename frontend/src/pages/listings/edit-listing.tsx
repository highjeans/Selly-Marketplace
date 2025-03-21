import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';
import TextArea from '@/components/common/TextArea';
import { TagsEditor } from '@/components/Tagging';
import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm, useFieldArray } from 'react-hook-form';
import { useQuery } from 'react-query';
import { useNavigate, useParams } from 'react-router';
import { z } from 'zod';
import { PublicListing } from './listing';

const EditListingData = z.object({
    title: z
        .string()
        .min(1, 'Title must be provided.')
        .max(32, 'Title too long.'),
    description: z.string().max(1000, 'Description too long.'),
    askingPrice: z
        .number()
        .multipleOf(0.01, 'Asking price must be a whole number of pence.')
        .min(1, 'Asking price must be at least £1.00'),
    specifics: z.preprocess(
        (val) => {
            if (!Array.isArray(val)) {
                return [];
            }
            return val.filter((v) => v.name && v.value);
        },
        z
            .array(
                z.object({
                    name: z.string().min(1).max(16),
                    value: z.string().min(1).max(32),
                })
            )
            .max(20)
    ),
    tags: z.array(z.string()).min(0),
    paymentMethods: z.array(z.string()).min(0),
});

export type TEditListingData = z.infer<typeof EditListingData>;

class HttpError extends Error {
    code: number;
    constructor(message: string, code: number) {
        super(message);
        this.code = code;
    }
}

function EditListing() {
    const params = useParams();
    const listingId = params.listingId;

    const auth = useAuth();
    const navigate = useNavigate();

    const {
        register,
        setValue,
        handleSubmit,
        control,
        clearErrors,
        formState: { isSubmitting, isDirty, isValid, errors, dirtyFields },
    } = useForm<TEditListingData>({
        resolver: zodResolver(EditListingData),
        defaultValues: {
            specifics: [{ name: '', value: '' }],
            tags: [],
            paymentMethods: [],
        },
        mode: 'onChange',
        reValidateMode: 'onChange',
    });

    useQuery<PublicListing>({
        queryKey: ['listings', listingId],
        queryFn: async () => {
            const res = await fetch(
                env.VITE_API_URL + '/listings/' + listingId,
                {
                    headers: {
                        Authorization: 'Bearer ' + auth.token,
                    },
                }
            );

            if (!res.ok) throw new HttpError(res.statusText, res.status);
            return res.json();
        },
        onSuccess: (data) => {
            const any = (arr?: boolean | boolean[]) =>
                typeof arr == 'boolean' ? arr : arr?.reduce((l, r) => l || r);

            if (!dirtyFields.title) setValue('title', data.title);
            if (!dirtyFields.description)
                setValue('description', data.description);
            if (!dirtyFields.askingPrice)
                setValue('askingPrice', data.askingPrice);
            if (!any(dirtyFields.tags)) setValue('tags', data.tags);
            if (!any(dirtyFields.paymentMethods))
                setValue('paymentMethods', data.paymentMethods);
            if (
                !any(
                    dirtyFields.specifics?.map(
                        (s) => s.name || s.value || false
                    )
                )
            )
                setValue('specifics', data.specifics);
        },
        retry: false,
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'specifics',
    });

    const onSubmit: SubmitHandler<TEditListingData> = async (data) => {
        const res = await fetch(env.VITE_API_URL + '/listings/' + listingId, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + auth.token,
            },
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            return alert('An error occurred');
        }

        const json = await res.json();
        const publicId = json.publicId;
        navigate('/listings/' + publicId);
    };

    return (
        <div className="flex flex-grow">
            <div className="my-2 flex w-full flex-col gap-4 sm:my-8">
                <div className="flex flex-col">
                    <h1 className="text-secondary-1 text-2xl font-medium">
                        Edit Listing
                    </h1>
                </div>
                <form
                    className="flex flex-grow flex-col gap-4"
                    onSubmit={handleSubmit(onSubmit)}
                    onChange={() => clearErrors('root')}
                >
                    <div className="flex flex-grow flex-row flex-wrap gap-4">
                        <div className="flex min-w-80 flex-grow basis-0 flex-col gap-4">
                            <div className="flex flex-col gap-1">
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    type="string"
                                    placeholder="Title"
                                    disabled={isSubmitting}
                                    {...register('title')}
                                />
                                {errors.title && (
                                    <p className="text-red-1 text-sm">
                                        {errors.title.message}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label htmlFor="description">Description</Label>
                                <TextArea
                                    placeholder="Description"
                                    disabled={isSubmitting}
                                    className="min-h-40 resize-none"
                                    {...register('description')}
                                />
                                {errors.description && (
                                    <p className="text-red-1 text-sm">
                                        {errors.description.message}
                                    </p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label htmlFor="askingPrice">
                                    Asking Price
                                </Label>
                                <Input
                                    type="number"
                                    placeholder="Asking Price"
                                    disabled={isSubmitting}
                                    {...register('askingPrice', {
                                        valueAsNumber: true,
                                    })}
                                />
                                {errors.askingPrice && (
                                    <p className="text-red-1 text-sm">
                                        {errors.askingPrice.message}
                                    </p>
                                )}
                            </div>
                            <TagsEditor control={control} name="tags" />
                            <div className="flex flex-col gap-2">
                                <Label>Specifics</Label>
                                <div className="flex flex-col gap-2">
                                    {fields.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="flex items-end gap-2"
                                        >
                                            <div className="flex-1">
                                                <Input
                                                    placeholder="Key"
                                                    disabled={isSubmitting}
                                                    {...register(
                                                        `specifics.${index}.name`
                                                    )}
                                                />
                                                {errors.specifics?.[index]
                                                    ?.name && (
                                                    <p className="text-red-1 text-sm">
                                                        {
                                                            errors.specifics[
                                                                index
                                                            ].name?.message
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <Input
                                                    placeholder="Value"
                                                    disabled={isSubmitting}
                                                    {...register(
                                                        `specifics.${index}.value`
                                                    )}
                                                />
                                                {errors.specifics?.[index]
                                                    ?.value && (
                                                    <p className="text-red-1 text-sm">
                                                        {
                                                            errors.specifics[
                                                                index
                                                            ].value?.message
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <Button
                                                variant="danger"
                                                type="button"
                                                disabled={
                                                    isSubmitting ||
                                                    fields.length === 1
                                                }
                                                onClick={() => remove(index)}
                                            >
                                                Remove
                                            </Button>
                                        </div>
                                    ))}
                                    {fields.length < 20 && (
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            disabled={isSubmitting}
                                            onClick={() =>
                                                append({ name: '', value: '' })
                                            }
                                            className="w-fit"
                                        >
                                            Add Specific
                                        </Button>
                                    )}
                                    {errors.specifics &&
                                        !Array.isArray(errors.specifics) && (
                                            <p className="text-red-1 text-sm">
                                                {errors.specifics.message}
                                            </p>
                                        )}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="ml-auto flex flex-row gap-2">
                        <Button
                            variant="secondary"
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => navigate('/listings/' + listingId)}
                        >
                            Cancel
                        </Button>

                        <Button
                            variant="success"
                            disabled={!isDirty || !isValid || isSubmitting}
                        >
                            Edit Listing
                        </Button>
                    </div>
                    {!isValid && <p className="text-red-1 text-sm"></p>}
                </form>
            </div>
        </div>
    );
}

export default EditListing;
