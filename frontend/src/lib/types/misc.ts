import { z } from 'zod';
import { ZPublicListing } from '@/lib/types/Listing';
import { capitalize } from '../util';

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

export enum PaymentMethod {
    CASH = 'CASH',
    PAYPAL = 'PAYPAL',
}
export function PMToString(pm: PaymentMethod): string {
    if (!pm) return pm;
    return capitalize(pm);
}

export enum SearchType {
    Title = 'title',
    Description = 'description',
    Tag = 'tag',
}

const _ZSearchResults = Paged(ZPublicListing);
export type SearchResults = z.infer<typeof _ZSearchResults>;
