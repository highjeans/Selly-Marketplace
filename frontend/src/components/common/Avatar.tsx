import { twMerge } from 'tailwind-merge';
import Image from './Image';
export default function Avatar({
    data,
    name = '',
    imageType = 'image/png',
    alt,
    className = '',
}: {
    data: Blob | string | null | undefined;
    name?: string;
    imageType?: string;
    alt: string;
    className?: string;
}) {
    return (
        <Image
            src={`data:${imageType};base64,` + data}
            forceFallback={data == null || data == undefined}
            fallback={
                <div
                    className={twMerge(
                        'bg-primary-1 text-light-gray-1 flex h-10 w-10 items-center justify-center rounded-full border-(length:--border-hc)',
                        className
                    )}
                >
                    {name.length > 0 ? name[0] : '?'}
                </div>
            }
            className={twMerge('h-10 w-10 rounded-full', className)}
            alt={alt}
        />
    );
}
