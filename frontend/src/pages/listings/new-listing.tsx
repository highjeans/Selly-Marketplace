import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';
import TextArea from '@/components/common/TextArea';
import { TagsEditor } from '@/components/Tagging';
import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { ZNewListingData, NewListingData } from '@/lib/types/Listing';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm, useFieldArray } from 'react-hook-form';
import { useNavigate } from 'react-router';

function NewListing() {
    const auth = useAuth();
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        control,
        clearErrors,
        formState: { isSubmitting, isDirty, isValid, errors },
    } = useForm<NewListingData>({
        resolver: zodResolver(ZNewListingData),
        defaultValues: {
            specifics: [{ name: '', value: '' }],
            tags: [],
            paymentMethods: [],
        },
        mode: 'onChange',
        reValidateMode: 'onChange',
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'specifics',
    });

    const onSubmit: SubmitHandler<NewListingData> = async (data) => {
        const res = await fetch(env.VITE_API_URL + '/listings', {
            method: 'POST',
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
        navigate('/listings/' + publicId + '/upload-pictures');
    };

    return (
        <div className="flex flex-grow">
            <div className="my-2 flex w-full flex-col gap-4 sm:my-8">
                <div className="flex flex-col">
                    <h1 className="text-secondary-1 text-2xl font-medium">
                        New Listing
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
                                    id="title"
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
                                    id="description"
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
                                <div className="relative">
                                    <span className="text-secondary-3 pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm">
                                        £
                                    </span>
                                    <Input
                                        id="askingPrice"
                                        type="number"
                                        step="0.01"
                                        placeholder="Asking Price"
                                        disabled={isSubmitting}
                                        className="pl-6"
                                        {...register('askingPrice', {
                                            valueAsNumber: true,
                                        })}
                                    />
                                </div>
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
                    <Button
                        variant="success"
                        className="ml-auto"
                        disabled={!isDirty || !isValid || isSubmitting}
                    >
                        Create Listing
                    </Button>
                    {!isValid && <p className="text-red-1 text-sm"></p>}
                </form>
            </div>
        </div>
    );
}

export default NewListing;
