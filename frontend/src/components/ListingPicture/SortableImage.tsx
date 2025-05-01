import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CircleX } from 'lucide-react';
import { Button } from '@headlessui/react';
import { useTheme } from '@/hooks/useTheme';

type ImageProps = {
    id: number;
    picture: string[];
    removeImage: (id: number) => void;
    position: number;
    submitting: boolean;
};

// Altered from dnd kit docs: https://docs.dndkit.com/presets/sortable
export function SortableImage({
    id,
    picture,
    removeImage,
    position,
    submitting,
}: ImageProps) {
    const { attributes, listeners, setNodeRef, transform, transition } =
        useSortable({ id: id });

    const { mode: theme } = useTheme();
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        padding: '0.5rem',
        maxWidth: '15rem',
    };

    return (
        <div className="mt-1 h-full w-full">
            <div
                className="relative h-full"
                ref={setNodeRef}
                style={style}
                {...attributes}
                {...listeners}
                aria-label={
                    position === 0 ? 'Main Picture' : 'Picture ' + position
                }
            >
                <Button
                    onKeyDown={(e) => {
                        if (e.key === 'Backspace') {
                            removeImage(id);
                        }
                    }}
                    aria-description="Press backspace"
                    disabled={submitting}
                    style={{
                        position: 'absolute',
                        right: '0%',
                        top: '-5%',
                        height: '35px',
                        width: '35px',
                    }} // Similar to button in upload component, 35px should probably be changed, even if it just uses a variable in css file. It works for now.
                    onClick={() => removeImage(id)}
                >
                    <CircleX
                        aria-label={
                            position === 0
                                ? 'Delete main picture'
                                : 'Delete picture ' + position
                        }
                        className="circle-x"
                        style={{
                            top: '0%',
                            right: '0px',
                            position: 'absolute',
                            touchAction: 'manipulation',
                        }}
                    />
                </Button>

                <div
                    className="rectangle static items-center overflow-hidden"
                    style={{
                        backgroundColor: 'var(--color-primary-5)',
                        touchAction: 'none',
                        outlineColor:
                            theme === 'high-contrast' ? '#ffffff' : undefined,
                    }}
                >
                    <img
                        className="h-full w-full object-contain"
                        src={'data:image/jpeg;base64,' + picture}
                        alt={'Picture ' + position}
                        style={{
                            zIndex: -1,
                            cursor: 'move',
                            touchAction: 'manipulation',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

export default SortableImage;
