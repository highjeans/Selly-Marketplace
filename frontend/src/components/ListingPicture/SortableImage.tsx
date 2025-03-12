import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CircleX } from 'lucide-react';

type ImageProps = {
    id: number;
    picture: string[];
    removeImage: (id: number) => void;
};

// Altered from dnd kit docs: https://docs.dndkit.com/presets/sortable
export function SortableImage({ id, picture, removeImage }: ImageProps) {
    const { attributes, listeners, setNodeRef, transform, transition } =
        useSortable({ id: id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        padding: '0.5rem',
    };

    return (
        <div className="flex" style={{ maxWidth: '200px', maxHeight: '300px' }}>
            <div
                ref={setNodeRef}
                style={style}
                {...attributes}
                {...listeners}
                className="flex"
            >
                <CircleX
                    className="circle-x absolute"
                    onClick={() => removeImage(id)}
                    style={{ right: 'auto' }}
                />
                <div style={{ width: '100%', border: '2px solid black' }}>
                    <img
                        src={'data:image/jpeg;base64,' + picture}
                        alt=""
                        style={{ zIndex: -1, cursor: 'move', height: '175px' }}
                    />
                </div>
            </div>
        </div>
    );
}

export default SortableImage;
