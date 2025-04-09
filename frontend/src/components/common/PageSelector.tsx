import { twMerge } from 'tailwind-merge';
import clsx from 'clsx';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { clamp } from '@/lib/util';
// import { ChevronLeft, ChevronRight } from 'lucide-react';

type Props = {
    page: number;
    totalPages: number;
    className?: string;
    setPage: (page: number) => void;
};
// modify to change number of select buttons
// You might want to use an odd number for this ;)
const showPages = 7;
// number of buttons to left and right of selected
const maxLeftRight = Math.floor(showPages / 2);

export default function PageSelector({
    page,
    totalPages,
    setPage: _setPage,
    className = '',
}: Props) {
    // have it more similar to an index
    totalPages -= 1;
    const setPage = (n: number) => {
        _setPage(clamp(0, totalPages, n));
    };

    // we want to try and center the middle button
    let left_buttons = Math.min(maxLeftRight, page);
    let right_buttons = Math.min(maxLeftRight, totalPages - page);

    if (left_buttons < maxLeftRight)
        right_buttons += maxLeftRight - left_buttons;
    if (right_buttons < maxLeftRight)
        left_buttons += maxLeftRight - right_buttons;

    return (
        // TODO: make sure total pages is 1 more than the page index
        <div
            className={twMerge(
                'flex flex-row items-center justify-center',
                className
            )}
        >
            <ChevronLeftIcon
                className={clsx(
                    'text-secondary-3 cursor-pointer',
                    page === 0 ? 'invisible' : ''
                )}
                onClick={() => setPage(page - 1)}
            />

            <div className="bg-secondary-5 rounded-xl">
                {(() => {
                    const pbs = [];
                    for (
                        let i = page - left_buttons;
                        i <= page + right_buttons;
                        i++
                    ) {
                        pbs.push(
                            <PageButton
                                n={i}
                                selected={page}
                                max={totalPages}
                                key={i}
                                setPage={setPage}
                                rb={[left_buttons, right_buttons]}
                            />
                        );
                    }
                    return pbs;
                })()}
            </div>
            <ChevronRightIcon
                className={clsx(
                    'text-secondary-3 cursor-pointer',
                    page === totalPages ? 'invisible' : ''
                )}
                onClick={() => setPage(page + 1)}
            />
        </div>
    );
}

function PageButton({
    n,
    selected,
    max,
    setPage,
    rb: [left_buttons, right_buttons] = [maxLeftRight, maxLeftRight],
}: {
    n: number;
    selected: number;
    max: number;
    setPage: (page: number) => void;
    rb?: [number, number];
}) {
    if (n < 0 || n > max) {
        return null;
    }
    return (
        <button
            onClick={() => {
                setPage(n);
            }}
            className={clsx(
                'min-h-10 min-w-10 cursor-pointer px-2 text-center leading-10 transition-all duration-200 ease-in-out',
                n === selected
                    ? 'bg-primary-1 text-secondary-5 hover:brightness-80'
                    : 'text-secondary-1',
                n <= selected ? 'rounded-tl-xl rounded-bl-xl' : '',
                n >= selected ? 'rounded-tr-xl rounded-br-xl' : '',
                n > selected && n < selected + right_buttons && n !== max
                    ? 'border-r-secondary-4 border-r-1'
                    : '',
                n < selected && n > selected - left_buttons && n !== 0
                    ? 'border-l-secondary-4 border-l-1'
                    : ''
            )}
        >
            {n + 1}
        </button>
    );
}
