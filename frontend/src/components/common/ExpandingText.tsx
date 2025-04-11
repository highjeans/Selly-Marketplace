import highlight from '@/lib/highlight';
import { Button } from '@headlessui/react';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';

export interface ExpandingTextProps {
    text: string;
    className?: string;
    bolding?: string;
    onToggle?: () => void;
}
const ExpandingText: React.FC<ExpandingTextProps> = ({
    text,
    className,
    bolding,
    onToggle,
}) => {
    // const line_number = 2;
    const [shouldClamp, setShouldClamp] = useState(false);
    // Check if text is clamped
    const [isClamped, setClamped] = useState(true);
    const textRef = useRef<HTMLParagraphElement | null>(null);

    useLayoutEffect(() => {
        if (
            textRef.current &&
            textRef.current.clientHeight < textRef.current.scrollHeight
        ) {
            setShouldClamp(true);
        }
    }, [textRef]);

    useEffect(() => onToggle?.(), [isClamped]);

    const inner = !bolding
        ? text
        : highlight(text, bolding, shouldClamp && isClamped);

    return (
        <Button
            className={twMerge(
                // FIX: overflow-hidden cuts off text in /offers/made and received, message used: "hello world"
                // Temporary solution: remove overflow-hidden
                'text-secondary-4 relative h-fit w-fit cursor-pointer rounded-md bg-transparent text-left text-sm transition-all duration-200 ease-in-out hover:backdrop-brightness-90 disabled:cursor-not-allowed ' +
                    (shouldClamp ? '' : 'pointer-events-none'),
                className
            )}
            style={{
                userSelect: 'text',
            }}
            onClick={(_) => setClamped((c) => !c)}
        >
            <p
                ref={textRef}
                className={
                    'text-secondary-2 text-ellipsis italic transition-all duration-200 ease-in-out ' +
                    (isClamped ? 'line-clamp-2' : '')
                }
            >
                {inner}
            </p>
        </Button>
    );
    /* <p>{shouldClamp ? "true" : "false"}</p>
    <p>{isClamped ? "true" : "false"}</p> */
};

export default ExpandingText;
