import Button from '@/components/common/Button';
import { Dropdown } from '@/components/common/Dropdown';
import Input from '@/components/common/Input';
import Label from '@/components/common/Label';
import TextArea from '@/components/common/TextArea';
import { TagsEditor } from '@/components/Tagging';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

enum Test {
    OptionA = "A", OptionB = "something", OptionC = "OptionC"
    // OptionA, OptionB, OptionC
}
const NewListingData = z.object({
    title: z.string().min(1).max(32),
    description: z.string().min(1).max(1000),
    /* specifics: z.array(
        z.object({
            key: z.string().min(1).max(16),
            value: z.string().min(1).max(32),
        })
    ), */
    tags: z.array(z.string()).min(1),
    test: z.nativeEnum(Test)
    // pictures: z.array(z.string()),
});


export type TNewListingData = z.infer<typeof NewListingData>;

function NewListing() {
    const {
        register,
        handleSubmit,
        control,
        clearErrors,
        formState: { isSubmitting, isDirty, isValid, errors },
    } = useForm<TNewListingData>({
        resolver: zodResolver(NewListingData),
    });

    const onSubmit: SubmitHandler<TNewListingData> = async (data) => {
        console.log(data);
        await new Promise((resolve) => setTimeout(resolve, 1000));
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
                    <Dropdown options={Test} icons={_ => <></>} name='test' control={control} defaultValue={Test.OptionA} />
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
                            <TagsEditor control={control} name="tags" />
                            <div className="flex flex-col gap-1">
                                <Label>Specifics</Label>
                            </div>
                        </div>
                        <div className="flex min-h-2 min-w-80 flex-grow basis-0 flex-col gap-1">
                            <Label>Pictures</Label>
                        </div>
                    </div>
                    <Button
                        variant="success"
                        className="ml-auto"
                        disabled={!isDirty || !isValid || isSubmitting}
                    >
                        Create Listing
                    </Button>
                </form>
            </div>
        </div>
    );
}

export default NewListing;
