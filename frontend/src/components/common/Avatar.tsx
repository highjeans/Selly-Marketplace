import Image from './Image';
export default function Avatar({
    data,
    name,
}: {
    data: Blob | null;
    name: string;
}) {
    return (
        <Image
            src={'data:image/png;base64,' + data}
            forceFallback={data == null}
            fallback={
                <div className="bg-primary-1 text-light-gray-1 flex h-10 w-10 items-center justify-center rounded-full">
                    {name.length > 0 ? name[0] : '?'}
                </div>
            }
            className="h-10 w-10 rounded-full"
        />
    );
}
