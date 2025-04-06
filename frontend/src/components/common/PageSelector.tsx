import { twMerge } from 'tailwind-merge';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Props = {
    page: number;
    totalPages: number;
    className?: string;
    setPage: (page: number) => void;
};
export default function PageSelector({
    page,
    totalPages,
    setPage,
    className = '',
}: Props) {
    // have it more similar to an index
    totalPages -= 1;

    const showPages = 5;
    const half = Math.floor(showPages / 2);
    return (
        // TODO: make sure total pages is 1 more than the page index
        <div className={twMerge('flex flex-row justify-center', className)}>
            <div className="bg-secondary-5 rounded-xl">
                {page <= half ? null : (
                    <ChevronLeft
                        className="text-secondary-1 cursor-pointer"
                        onClick={() => setPage(page - 1)}
                    />
                )}
                {(() => {
                    // FIXME: all this logic is completely broken, fix for later but this is bootleg functional
                    const pbs = [];
                    for (let i = -half; i < showPages - half; i++) {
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
                {page < showPages - half ? null : (
                    <ChevronRight
                        className="text-secondary-1 cursor-pointer"
                        onClick={() => setPage(page + 1)}
                    />
                )}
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
                n > selected && n !== max
                    ? 'border-r-secondary-4 border-r-1'
                    : '',
                n < selected && n !== 0 ? 'border-l-secondary-4 border-l-1' : ''
            )}
        >
            {n + 1}
        </button>
    );
}
