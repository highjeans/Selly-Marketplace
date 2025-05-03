import { z } from 'zod';

export const ZPublicListing = z.object({
    publicId: z.string(),
    title: z.string().min(1),
    description: z.string(),
    askingPrice: z.number().gt(0),
    specifics: z.array(
        z.object({
            name: z.string(),
            value: z.string(),
        })
    ),
    tags: z.array(z.string()),
    pictures: z.array(
        z.object({
            position: z.number(),
            data: z.string(),
        })
    ),
    paymentMethods: z.array(z.string()),
    authorId: z.string().or(z.null()),
    authorName: z.string().or(z.null()),
    authorAvatar: z.string().or(z.null()),
    authorRating: z.number().or(z.null()),
});

export type PublicListing = z.infer<typeof ZPublicListing>;

export const ZNewListingData = z.object({
    title: z
        .string()
        .min(1, 'Title must be provided.')
        .max(32, 'Title too long.'),
    description: z.string().max(1000, 'Description too long.'),
    askingPrice: z
        .number({
            required_error: 'An asking price must be provided',
            invalid_type_error: 'Asking price must be a number',
        })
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

export type NewListingData = z.infer<typeof ZNewListingData>;

export const ZEditListingData = z.object({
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

export type EditListingData = z.infer<typeof ZEditListingData>;
