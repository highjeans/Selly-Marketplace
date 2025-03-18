import { z } from 'zod';

export class HttpError extends Error {
    code: number;
    constructor(message: string, code: number) {
        super(message);
        this.code = code;
    }
}

export const Paged = <Item extends z.ZodTypeAny>(itemSchema: Item) => {
    const sort = z.object({
        sorted: z.boolean(),
        empty: z.boolean(),
        unsorted: z.boolean(),
    });

    const nonNeg = (purpose: string) =>
        z.number().gte(0, `Cannot have a negative ${purpose}.`);

    return z.object({
        content: z.array(itemSchema),
        pageable: z.object({
            pageNumber: nonNeg('page number'),
            pageSize: nonNeg('page size'),
            sort: sort,
            offset: nonNeg('offset'),
            paged: z.boolean(),
            unpaged: z.boolean(),
        }),
        last: z.boolean(),
        totalPages: nonNeg('total page count'),
        totalElements: nonNeg('total element count'),
        size: nonNeg('page size'),
        number: nonNeg('page number'),
        sort: sort,
        first: z.boolean(),
        numberOfElements: nonNeg('number of elements'),
        empty: z.boolean(),
    });
};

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
});

export type PublicListing = z.infer<typeof ZPublicListing>;

export const ZNewListingData = z.object({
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
