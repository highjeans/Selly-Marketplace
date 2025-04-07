import { twMerge } from 'tailwind-merge';
import clsx from 'clsx';
// import { ChevronLeft, ChevronRight } from 'lucide-react';

type Props = {
    page: number;
    totalPages: number;
    className?: string;
    setPage: (page: number) => void;
};
// modify to change number of select buttons
// You might want to use an odd number for this ;)
const showPages = 5;
// number of buttons to left and right of selected
const lrButtons = Math.floor(showPages / 2);

export default function PageSelector({
    page,
    totalPages,
    setPage,
    className = '',
}: Props) {
    // have it more similar to an index
    totalPages -= 1;

    return (
        // TODO: make sure total pages is 1 more than the page index
        <div className={twMerge('flex flex-row justify-center', className)}>
            <div className="bg-secondary-5 rounded-xl">
                {(() => {
                    const pbs = [];
                    for (let i = page - lrButtons; i <= page + lrButtons; i++) {
                        pbs.push(
                            <PageButton
                                n={i}
                                selected={page}
                                max={totalPages}
                                setPage={setPage}
                            />
                        );
                    }
                    return pbs;
                })()}
            </div>
        </div>
    );
}

function PageButton({
    n,
    selected,
    max,
    setPage,
}: {
    n: number;
    selected: number;
    max: number;
    setPage: (page: number) => void;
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
                'transition-color min-h-10 min-w-10 cursor-pointer px-2 text-center leading-10 duration-200 ease-in-out',
                n === selected
                    ? 'bg-primary-1 text-secondary-5 hover:brightness-80'
                    : 'text-secondary-1',
                n <= selected ? 'rounded-tl-xl rounded-bl-xl' : '',
                n >= selected ? 'rounded-tr-xl rounded-br-xl' : '',
                n > selected && n < selected + lrButtons && n !== max
                    ? 'border-r-secondary-4 border-r-1'
                    : '',
                n < selected && n > selected - lrButtons && n !== 0
                    ? 'border-l-secondary-4 border-l-1'
                    : ''
            )}
        >
            {n + 1}
        </button>
    );
}
